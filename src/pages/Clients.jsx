import { useState } from "react";
import { deleteClient, getClients, saveClient } from "../lib/storage";

const empty = { id: null, name: "", email: "", phone: "", address: "" };

export default function Clients() {
  const [list, setList] = useState(getClients);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const set = (k, v) => setForm({ ...form, [k]: v });

  const save = () => {
    if (!form.name.trim()) return setErr("Enter a client name.");
    if (!saveClient(form))
      return setErr("Could not save. Browser storage is full.");
    setErr("");
    setForm(empty);
    setList(getClients());
  };
  const remove = (c) => {
    if (
      !confirm(
        `Delete ${c.name}? Invoices that already use this client are not changed.`,
      )
    )
      return;
    deleteClient(c.id);
    setList(getClients());
    if (form.id === c.id) setForm(empty);
  };

  return (
    <section className="page wide">
      <h1>Clients</h1>
      <p className="lead">
        Save the people you bill, then pick them when you create an invoice.
      </p>
      <div className="clients-grid">
        <div className="form panel">
          <h3>{form.id ? "Edit client" : "New client"}</h3>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </label>
          <label>
            Address
            <textarea
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </label>
          {err && (
            <p role="alert" className="late">
              {err}
            </p>
          )}
          <div className="row">
            <button className="btn btn-primary" onClick={save}>
              {form.id ? "Save changes" : "Add client"}
            </button>
            {form.id && (
              <button className="btn" onClick={() => setForm(empty)}>
                Cancel
              </button>
            )}
          </div>
        </div>
        <div>
          {list.length === 0 ? (
            <p className="lead">No saved clients yet.</p>
          ) : (
            <table className="list">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>
                      {[c.email, c.phone].filter(Boolean).join(" · ") ||
                        "No contact details"}
                    </td>
                    <td className="actions-cell">
                      <button className="btn" onClick={() => setForm(c)}>
                        Edit
                      </button>
                      <button className="btn" onClick={() => remove(c)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
