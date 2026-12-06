import { useState } from "react";
import {
  deleteCatalogItem,
  getCatalog,
  getSettings,
  saveCatalogItem,
} from "../lib/storage";
import { formatMoney } from "../lib/calc";

const empty = { id: null, description: "", price: "" };

export default function Catalog() {
  const [list, setList] = useState(getCatalog);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const currency = getSettings().currency;
  const set = (k, v) => setForm({ ...form, [k]: v });

  const save = () => {
    if (!form.description.trim()) return setErr("Enter a description.");
    if (!saveCatalogItem(form))
      return setErr("Could not save. Browser storage is full.");
    setErr("");
    setForm(empty);
    setList(getCatalog());
  };
  const remove = (c) => {
    if (
      !confirm(
        `Delete "${c.description}" from the catalog? Existing invoices are not changed.`,
      )
    )
      return;
    deleteCatalogItem(c.id);
    setList(getCatalog());
    if (form.id === c.id) setForm(empty);
  };

  return (
    <section className="page wide">
      <h1>Catalog</h1>
      <p className="lead">
        Services and products you bill often. Add them to an invoice in one
        click.
      </p>
      <div className="clients-grid">
        <div className="form panel">
          <h3>{form.id ? "Edit item" : "New item"}</h3>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          <label>
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </label>
          {err && (
            <p role="alert" className="late">
              {err}
            </p>
          )}
          <div className="row">
            <button className="btn btn-primary" onClick={save}>
              {form.id ? "Save changes" : "Add item"}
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
            <p className="lead">
              No saved items yet. You can also save an item straight from the
              invoice editor.
            </p>
          ) : (
            <table className="list">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Price</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id}>
                    <td>{c.description}</td>
                    <td>{formatMoney(c.price, currency)}</td>
                    <td className="actions-cell">
                      <button className="btn" onClick={() => setForm({ ...c })}>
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
