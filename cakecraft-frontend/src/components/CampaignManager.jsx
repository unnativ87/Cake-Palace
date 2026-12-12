import React, { useState, useEffect } from 'react';

export default function CampaignManager({ api, cakes }) {
  const [campaigns, setCampaigns] = useState([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const categories = [...new Set(cakes.map((c) => c.CATEGORY))];

  async function load() {
    try {
      setCampaigns(await api('/admin/campaigns'));
    } catch (error) {
      setNotice(error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function action(callback) {
    setBusy(true);
    setNotice('');

    try {
      await callback();
      await load();
      setNotice('Campaign updated successfully.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  function save(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    data.recurring = form.elements.recurring.checked;
    data.priority = Number(data.priority);

    action(async () => {
      await api('/admin/campaigns', 'POST', data);
      form.reset();
    });
  }

  return (
    <section className="campaign-manager">
      <div className="campaign-heading">
        <small>CAKECRAFT ADMINISTRATION</small>
        <h2>Festival & Campaign Manager</h2>
        <p>Schedule seasonal collections and storefront themes.</p>
      </div>

      {notice && <aside>{notice}</aside>}

      <form onSubmit={save} className="campaign-form">
        <h2>Create campaign</h2>

        <label>
          Campaign title
          <input name="title" placeholder="Christmas Special" maxLength="150" required />
        </label>

        <label>
          Subtitle
          <input name="subtitle" placeholder="Celebrate with something sweet" maxLength="300" />
        </label>

        <div className="campaign-fields">
          <label>
            Featured category
            <select name="category" required>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label>
            Website theme
            <select name="theme">
              <option value="default">Default</option>
              <option value="christmas">Christmas</option>
              <option value="newyear">New Year</option>
              <option value="valentine">Valentine</option>
              <option value="diwali">Diwali</option>
              <option value="holi">Holi</option>
            </select>
          </label>

          <label>
            Start date
            <input type="date" name="startDate" required />
          </label>

          <label>
            End date
            <input type="date" name="endDate" required />
          </label>
        </div>

        <label>
          Banner image path
          <input name="banner" defaultValue="/images/cake-1.svg" maxLength="1000" required />
        </label>

        <label>
          Campaign priority
          <input type="number" name="priority" defaultValue="10" min="0" max="1000" required />
        </label>

        <label className="campaign-checkbox">
          <input type="checkbox" name="recurring" />
          Repeat automatically every year
        </label>

        <button disabled={busy}>{busy ? 'Saving...' : 'Create campaign'}</button>
      </form>

      <h2>Scheduled campaigns</h2>

      <div className="campaign-list">
        {campaigns.map((campaign) => (
          <article key={campaign.ID} className="campaign-item">
            <img src={campaign.BANNER} alt={campaign.TITLE} />

            <div>
              <small>{campaign.CATEGORY}</small>

              <h3>{campaign.TITLE}</h3>

              <p>{campaign.SUBTITLE}</p>

              <p>
                {campaign.START_DATE}
                {' to '}
                {campaign.END_DATE}
              </p>

              <p>{Number(campaign.RECURRING) === 1 ? 'Repeats every year' : 'One-time campaign'}</p>

              <strong>{Number(campaign.ENABLED) === 1 ? 'Enabled' : 'Disabled'}</strong>
            </div>

            <div className="campaign-actions">
              <button
                disabled={busy}
                onClick={() =>
                  action(() => api('/admin/campaigns/' + campaign.ID + '/toggle', 'PUT'))
                }
              >
                {Number(campaign.ENABLED) === 1 ? 'Disable' : 'Enable'}
              </button>

              <button
                disabled={busy}
                className="danger-button"
                onClick={() => {
                  if (window.confirm('Delete this campaign?')) {
                    action(() => api('/admin/campaigns/' + campaign.ID, 'DELETE'));
                  }
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
