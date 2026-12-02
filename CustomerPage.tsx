import { useEffect, useState } from "react";
import styles from "./CustomerPage.module.css";

type Order = {
  id: string;
  product: string;
  date: string;
  amount: number;
  status: "sendt" | "levert";
};

type Customer = {
  name: string;
  phone: string;
};

function CustomerPage({ customerId }: { customerId: string }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("alle");
  const [sortBy, setSortBy] = useState("dato");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 600);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/customers/${customerId}`).then(r => r.json()),
      fetch(`/api/customers/${customerId}/orders`).then(r => r.json()),
    ])
      .then(([c, o]) => {
        setCustomer(c);
        setOrders(o);
        setName(c.name);
        setPhone(c.phone);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [customerId]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 600);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  async function saveCustomer() {
    const res = await fetch(`/api/customers/${customerId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    setCustomer(await res.json());
    setIsEditing(false);
  }

  const visibleOrders = orders
    .filter(o => status === "alle" || o.status === status)
    .filter(o => o.product.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortBy === "dato" ? new Date(b.date).getTime() - new Date(a.date).getTime() : b.amount - a.amount
    );

  if (loading) return <p>Laster …</p>;
  if (error || !customer) return <p>Noe gikk galt</p>;

  return (
    <div className={isMobile ? styles.layoutMobile : styles.layoutDesktop}>
      <section>
        {isEditing ? (
          <>
            <label>Navn <input value={name} onChange={e => setName(e.target.value)} /></label>
            <label>Telefon <input value={phone} onChange={e => setPhone(e.target.value)} /></label>
            <button onClick={saveCustomer}>Lagre</button>
            <button onClick={() => setIsEditing(false)}>Avbryt</button>
          </>
        ) : (
          <>
            <h1>{customer.name}</h1>
            <p>{customer.phone}</p>
            <button onClick={() => setIsEditing(true)}>Rediger</button>
          </>
        )}
      </section>

      <section>
        <h2>Ordre</h2>
        <input aria-label="Søk" value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="alle">Alle</option>
          <option value="sendt">Sendt</option>
          <option value="levert">Levert</option>
        </select>
        <select aria-label="Sortering" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="dato">Nyeste først</option>
          <option value="beløp">Høyeste beløp</option>
        </select>
        <ul>
          {visibleOrders.map(o => (
            <li key={o.id}>
              <button onClick={() => setSelectedOrder(o)}>
                {new Date(o.date).toLocaleDateString("nb-NO")} – {o.product} –{" "}
                {o.amount.toLocaleString("nb-NO", { style: "currency", currency: "NOK" })}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {selectedOrder && (
        <div className={styles.modal}>
          <h2>Ordre {selectedOrder.id}</h2>
          <p>Produkt: {selectedOrder.product}</p>
          <p>Dato: {new Date(selectedOrder.date).toLocaleDateString("nb-NO")}</p>
          <p>Beløp: {selectedOrder.amount.toLocaleString("nb-NO", { style: "currency", currency: "NOK" })}</p>
          <button onClick={() => setSelectedOrder(null)}>Lukk</button>
        </div>
      )}
    </div>
  );
}

export default CustomerPage;
