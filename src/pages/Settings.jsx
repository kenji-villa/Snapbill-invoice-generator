import { useState } from "react";
import {
  exportBackup,
  getSettings,
  importBackup,
  saveSettings,
} from "../lib/storage";
import { readLogo } from "../lib/export";
import { currencyOptions } from "../lib/calc";

export default function Settings() {
  const [s, setS] = useState(getSettings);
  const [saved, setSaved] = useState(false);
  const setCompany = (k, v) =>
    setS({ ...s, company: { ...s.company, [k]: v } });

  const save = () => {
    setSaved(saveSettings(s));
    setTimeout(() => setSaved(false), 1800);
  };
  const onLogo = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setCompany("logo", await readLogo(f));
    } catch (err) {
      alert(err.message);
    }
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([exportBackup()], { type: "application/json" }),
    );
    a.download = "snapbill-backup.json";
    a.click();
  };
  const restore = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      importBackup(await f.text());
      setS(getSettings());
      alert("Backup restored.");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <section className="page narrow">
      <h1>Settings</h1>
      <div className="form">
        <label>
          Company name
          <input
            value={s.company.name}
            onChange={(e) => setCompany("name", e.target.value)}
          />
        </label>
        <label>
          Email
          <input
            value={s.company.email}
            onChange={(e) => setCompany("email", e.target.value)}
          />
        </label>
        <label>
          Phone
          <input
            value={s.company.phone}
            onChange={(e) => setCompany("phone", e.target.value)}
          />
        </label>
        <label>
          Address
          <textarea
            value={s.company.address}
            onChange={(e) => setCompany("address", e.target.value)}
          />
        </label>
        <label>
          Logo (optional)
          <input type="file" accept="image/*" onChange={onLogo} />
        </label>
        {s.company.logo && (
          <div className="logo-row">
            <img src={s.company.logo} alt="Company logo" height="48" />
            <button className="btn" onClick={() => setCompany("logo", null)}>
              Remove logo
            </button>
          </div>
        )}
        <label>
          Default currency
          <select
            value={s.currency}
            onChange={(e) => setS({ ...s, currency: e.target.value })}
          >
            {currencyOptions(s.currency).map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Default VAT rate (%)
          <input
            type="number"
            min="0"
            value={s.taxRate}
            onChange={(e) => setS({ ...s, taxRate: e.target.value })}
          />
        </label>
        <label>
          Invoice number prefix
          <input
            value={s.numberPrefix}
            onChange={(e) => setS({ ...s, numberPrefix: e.target.value })}
          />
        </label>
        <label>
          Payment details
          <textarea
            value={s.paymentInfo}
            onChange={(e) => setS({ ...s, paymentInfo: e.target.value })}
          />
        </label>
        <label>
          Default terms
          <textarea
            value={s.terms}
            onChange={(e) => setS({ ...s, terms: e.target.value })}
          />
        </label>
      </div>
      <div className="row">
        <button className="btn btn-primary" onClick={save}>
          {saved ? "Saved" : "Save settings"}
        </button>
        <button className="btn" onClick={download}>
          Download backup
        </button>
        <label className="btn">
          Restore backup
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={restore}
          />
        </label>
      </div>
    </section>
  );
}
