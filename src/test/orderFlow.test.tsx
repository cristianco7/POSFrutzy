import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  orders: [] as Record<string, unknown>[],
  inserted: [] as Record<string, unknown>[],
  updates: [] as Record<string, unknown>[],
  catalog: [] as Record<string, unknown>[],
  failWrites: false,
  session: null as { user: { id: string } } | null,
  admins: [] as string[],
}));

vi.mock("@/lib/supabase", () => {
  const channel = { on: () => channel, subscribe: () => channel };
  const failure = { message: "offline" };
  // Only the signed-in admin client may change the catalog, as the database policies enforce.
  const makeClient = (isAdminClient: boolean) => ({
      channel: () => channel,
      removeChannel: () => {},
      from: (table: string) => ({
        select: () => ({
          eq: (_column: string, id: string) => ({
            maybeSingle: async () => ({ data: db.admins.includes(id) ? { user_id: id } : null, error: null }),
          }),
          order: async () => ({ data: table === "orders" ? db.orders : table === "catalog" ? db.catalog : [], error: null }),
        }),
        insert: (rows: Record<string, unknown>[]) => ({
          select: () => ({
            single: async () => {
              if (db.failWrites) return { data: null, error: failure };
              db.inserted.push(...rows);
              return { data: rows[0], error: null };
            },
          }),
        }),
        upsert: async (saved: Record<string, unknown>) => {
          if (db.failWrites || !isAdminClient || !db.session) return { error: failure };
          db.catalog = [...db.catalog.filter((c) => c.id !== saved.id || c.kind !== saved.kind), saved];
          return { error: null };
        },
        update: (values: Record<string, unknown>) => ({
          eq: async () => {
            if (db.failWrites) return { error: failure };
            db.updates.push(values);
            return { error: null };
          },
        }),
      }),
  });

  let notify = (_event: string, _session: typeof db.session) => {};
  const auth = {
    onAuthStateChange: (callback: typeof notify) => {
      notify = callback;
      callback("INITIAL_SESSION", db.session);
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      if (password !== "correct") return { error: { code: "invalid_credentials" } };
      db.session = { user: { id: email } };
      notify("SIGNED_IN", db.session);
      return { error: null };
    },
    signOut: async () => {
      db.session = null;
      notify("SIGNED_OUT", null);
      return { error: null };
    },
  };
  return { supabase: makeClient(false), adminClient: { ...makeClient(true), auth } };
});

import Index from "@/pages/Index";
import Kitchen from "@/pages/Kitchen";

const row = (id: string, number: number, minutesAgo: number, status = "pending") => ({
  id,
  order_number: number,
  status,
  total: 8000,
  location: `Mesa ${number}`,
  created_at: new Date(Date.now() - minutesAgo * 60000).toISOString(),
  updated_at: new Date().toISOString(),
  items: [
    {
      id: "i1",
      product: { id: "p22", categoryId: "helados-especiales", name: "Brownie con helado", price: 8000, hasFlavors: true, maxFlavors: 1 },
      quantity: 2,
      customization: { flavors: ["mango"], extras: ["queso"], removedIngredients: ["Chantilly"], notes: "bien frío" },
      unitPrice: 8000,
      totalPrice: 16000,
    },
  ],
});

const renderAt = async (ui: React.ReactElement) => {
  await act(async () => {
    render(<MemoryRouter>{ui}</MemoryRouter>);
  });
};

const addBrownieForTable3 = () => {
  fireEvent.change(screen.getByLabelText("Buscar producto"), { target: { value: "brownie con" } });
  fireEvent.click(screen.getByRole("button", { name: /Brownie con helado/ }));
  fireEvent.click(screen.getByRole("button", { name: "Vainilla" }));
  fireEvent.click(screen.getByRole("button", { name: "Sin Chantilly" }));
  fireEvent.click(screen.getByRole("button", { name: /Agregar al pedido/ }));
  const panel = screen.getByRole("complementary", { name: "Pedido actual" });
  return within(panel);
};

beforeEach(() => {
  localStorage.setItem("frutzy-role", "admin");
  db.orders = [];
  db.inserted = [];
  db.catalog = [];
  db.updates = [];
  db.failWrites = false;
  db.session = null;
  db.admins = ["owner@example.com"];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("taking an order", () => {
  it("requires a table, then sends flavors and removed ingredients to the kitchen", async () => {
    await renderAt(<Index />);
    const panel = addBrownieForTable3();
    expect(panel.getByRole("button", { name: "Elige la mesa" })).toBeDisabled();

    fireEvent.click(panel.getByRole("button", { name: "Mesa 3" }));
    await act(async () => {
      fireEvent.click(panel.getByRole("button", { name: "Enviar a cocina" }));
    });

    expect(screen.getByRole("status")).toHaveTextContent("Pedido enviado a cocina");
    expect(db.inserted).toHaveLength(1);
    expect(db.inserted[0]).toMatchObject({ location: "Mesa 3", status: "pending", total: 8000 });
    const [item] = JSON.parse(db.inserted[0].items as string);
    expect(item.customization).toMatchObject({ flavors: ["vanilla"], removedIngredients: ["Chantilly"] });
  });

  it("asks for the flavor before adding the product", async () => {
    await renderAt(<Index />);
    fireEvent.change(screen.getByLabelText("Buscar producto"), { target: { value: "brownie con" } });
    fireEvent.click(screen.getByRole("button", { name: /Brownie con helado/ }));
    expect(screen.getByRole("button", { name: /Elige el sabor/ })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Vainilla" }));
    expect(screen.getByRole("button", { name: /Agregar al pedido/ })).toBeEnabled();
  });

  it("offers only the ingredients the product really has", async () => {
    await renderAt(<Index />);
    fireEvent.change(screen.getByLabelText("Buscar producto"), { target: { value: "maracumix" } });
    fireEvent.click(screen.getByRole("button", { name: /Maracumix/ }));
    expect(screen.getAllByRole("button", { name: /^Sin / }).map((b) => b.textContent)).toEqual([
      "Sin Chantilly", "Sin Mango", "Sin Maracuyá", "Sin Leche condensada",
    ]);
  });

  it("keeps the cart when the order cannot be sent", async () => {
    db.failWrites = true;
    await renderAt(<Index />);
    const panel = addBrownieForTable3();
    fireEvent.click(panel.getByRole("button", { name: "Mesa 3" }));
    await act(async () => {
      fireEvent.click(panel.getByRole("button", { name: "Enviar a cocina" }));
    });

    expect(panel.getByRole("alert")).toHaveTextContent("No se pudo enviar");
    expect(panel.getByText("Brownie con helado")).toBeInTheDocument();
  });
});

describe("who uses this device", () => {
  it("asks once, then opens only the kitchen for the cooks", async () => {
    localStorage.clear();
    db.orders = [row("a", 1, 1)];
    await renderAt(<Index />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Cocina/ })); });
    expect(screen.getByRole("article")).toHaveTextContent("Mesa 1");
    expect(screen.queryByRole("navigation")).toBeNull();
    cleanup();

    await renderAt(<Index />);
    expect(screen.getByRole("article")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cambiar" }));
    expect(screen.getByRole("button", { name: /Mesero/ })).toBeInTheDocument();
  });

  it("shows waiters only what they need", async () => {
    localStorage.clear();
    await renderAt(<Index />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Mesero/ })); });
    const nav = within(screen.getByRole("navigation"));
    expect(nav.getAllByRole("button").map((b) => b.textContent)).toEqual(["Tomar", "Pedidos", "Cambiar"]);
  });
});

describe("kitchen screen", () => {
  it("shows the oldest order first with everything the cook needs", async () => {
    db.orders = [row("b", 2, 1), row("a", 1, 12)];
    await renderAt(<Kitchen />);
    const cards = screen.getAllByRole("article");
    expect(cards[0]).toHaveTextContent("Mesa 1");
    expect(cards[0]).toHaveTextContent("12 min");
    expect(cards[0]).toHaveTextContent("Mango");
    expect(cards[0]).toHaveTextContent("Queso");
    expect(cards[0]).toHaveTextContent("Sin Chantilly");
    expect(cards[0]).toHaveTextContent("bien frío");
  });

  it("finishes an order with a single tap, and can undo", async () => {
    db.orders = [row("a", 1, 1)];
    await renderAt(<Kitchen />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Listo/ })); });
    expect(db.updates.map((u) => u.status)).toEqual(["completed"]);
    expect(screen.queryByRole("article")).toBeNull();

    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Deshacer/ })); });
    expect(db.updates.at(-1)?.status).toBe("pending");
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it("does not finish the next order on an accidental double tap", async () => {
    db.orders = [row("a", 1, 9), row("b", 2, 1)];
    await renderAt(<Kitchen />);
    const tap = () => act(async () => { fireEvent.click(screen.getAllByRole("button", { name: /Listo/ })[0]); });
    await tap();
    await tap();
    expect(db.updates).toHaveLength(1);
    expect(screen.getByRole("article")).toHaveTextContent("Mesa 2");
  });

  it("still shows orders that were already being prepared, in order of arrival", async () => {
    db.orders = [row("b", 2, 1), row("a", 1, 12, "preparing")];
    await renderAt(<Kitchen />);
    expect(screen.getAllByRole("article").map((c) => within(c).getByRole("heading").textContent)).toEqual(["Mesa 1", "Mesa 2"]);
  });

  it("turns the sound on with the first tap anywhere", async () => {
    const node = { connect: () => node, frequency: {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, start() {}, stop() {} };
    const resume = vi.fn(async () => {});
    vi.stubGlobal("AudioContext", class {
      currentTime = 0; destination = {}; resume = resume; close = async () => {};
      createOscillator = () => node; createGain = () => node;
    });
    await renderAt(<Kitchen />);
    expect(screen.getByRole("button", { name: /activar el sonido/ })).toBeInTheDocument();
    fireEvent.click(document.body);
    expect(resume).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /activar el sonido/ })).toBeNull();
    vi.unstubAllGlobals();
  });

  it("puts the order back when the status change is not saved", async () => {
    db.orders = [row("a", 1, 1)];
    await renderAt(<Kitchen />);
    db.failWrites = true;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Listo/ })); });
    await waitFor(() => expect(screen.getByRole("button", { name: /Listo/ })).toBeInTheDocument());
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar");
  });
});

describe("products without a fixed price", () => {
  it("asks for the price when selling and charges it", async () => {
    await renderAt(<Index />);
    fireEvent.change(screen.getByLabelText("Buscar producto"), { target: { value: "coca" } });
    const card = screen.getByRole("button", { name: /Coca-Cola 400 ml/ });
    expect(card).toHaveTextContent("Precio al vender");
    fireEvent.click(card);

    expect(screen.getByRole("button", { name: /Agregar al pedido/ })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Precio de venta"), { target: { value: "4000" } });
    fireEvent.click(screen.getByRole("button", { name: /Agregar al pedido/ }));

    const panel = within(screen.getByRole("complementary", { name: "Pedido actual" }));
    fireEvent.click(panel.getByRole("button", { name: "Para llevar" }));
    await act(async () => { fireEvent.click(panel.getByRole("button", { name: "Enviar a cocina" })); });
    expect(db.inserted[0]).toMatchObject({ total: 4000 });
    expect(JSON.parse(db.inserted[0].items as string)[0].product.price).toBe(4000);
  });
});

describe("admin catalog", () => {
  const openAdmin = async () => {
    db.session = { user: { id: "owner@example.com" } };
    await renderAt(<Index />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Admin" })); });
  };
  const setPrice = async (product: string, price: string) => {
    fireEvent.click(screen.getByRole("button", { name: `Editar ${product}` }));
    fireEvent.change(screen.getByLabelText("Precio"), { target: { value: price } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" })); });
  };

  it("keeps a changed price after reloading the app", async () => {
    await openAdmin();
    await setPrice("Copa Frutzy", "14000");
    cleanup();

    await renderAt(<Index />);
    expect(screen.getByRole("button", { name: /Copa Frutzy/ })).toHaveTextContent("14.000");
  });

  it("keeps changed extra prices and deleted products after reloading", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await openAdmin();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Eliminar Lulada" })); });
    fireEvent.click(screen.getByRole("button", { name: "Extras" }));
    await setPrice("Granola", "2500");
    cleanup();

    await renderAt(<Index />);
    expect(screen.queryByRole("button", { name: /Lulada/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Copa Frutzy/ }));
    expect(screen.getByRole("button", { name: /^Granola/ })).toHaveTextContent("2.500");
  });

  it("restores the old price and warns when saving fails", async () => {
    await openAdmin();
    db.failWrites = true;
    await setPrice("Copa Frutzy", "14000");
    expect(screen.getByRole("alert")).toHaveTextContent("no se guardó");
    expect(screen.queryByText(/14\.000/)).toBeNull();
  });
});

describe("admin login", () => {
  const signIn = async (email: string, password: string) => {
    await renderAt(<Index />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Admin" })); });
    fireEvent.change(screen.getByLabelText("Correo"), { target: { value: email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: password } });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Entrar" })); });
  };
  const panel = () => screen.queryByRole("button", { name: "Editar Copa Frutzy" });

  it("opens the panel for an administrator and closes it on sign out", async () => {
    await signIn("owner@example.com", "correct");
    expect(panel()).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Salir" })); });
    expect(panel()).toBeNull();
    expect(screen.getByLabelText("Correo")).toBeInTheDocument();
  });

  it("rejects a wrong password", async () => {
    await signIn("owner@example.com", "wrong");
    expect(screen.getByRole("alert")).toHaveTextContent("Correo o contraseña incorrectos");
    expect(panel()).toBeNull();
  });

  it("rejects an account that is not an administrator", async () => {
    await signIn("stranger@example.com", "correct");
    expect(screen.getByRole("alert")).toHaveTextContent("no es administradora");
    expect(panel()).toBeNull();
  });
});
