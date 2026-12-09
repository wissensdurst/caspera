const footer = document.querySelector("#contact-footer[data-sanity-project][data-sanity-dataset]");

if (footer) {
  const { sanityProject: projectId, sanityDataset: dataset } = footer.dataset;
  const query = `*[_type in ["donor", "partner"]] | order(displayOrder asc, name asc) {
    _type, name, altText, logo { asset->{url} }
  }`;
  const url = new URL(`https://${projectId}.api.sanity.io/v2026-06-23/data/query/${encodeURIComponent(dataset)}`);
  url.searchParams.set("query", query);

  const logoUrl = (rawUrl, width) => {
    if (typeof rawUrl !== "string") return "";
    try {
      const image = new URL(rawUrl);
      if (image.hostname !== "cdn.sanity.io") return "";
      if (!image.pathname.toLowerCase().endsWith(".svg")) {
        image.searchParams.set("auto", "format");
        image.searchParams.set("fit", "max");
        image.searchParams.set("w", String(width));
        image.searchParams.set("h", "180");
      }
      return image.toString();
    } catch {
      return "";
    }
  };

  const render = (entries, type, sectionSelector, listSelector, itemClass, imageClass, width) => {
    const section = footer.querySelector(sectionSelector);
    const list = section?.querySelector(listSelector);
    if (!section || !list) return 0;

    const items = entries
      .filter((entry) => entry?._type === type && typeof entry.name === "string" && entry.name.trim())
      .map((entry) => ({
        name: entry.name.trim(),
        alt: typeof entry.altText === "string" && entry.altText.trim() || entry.name.trim(),
        src: logoUrl(entry.logo?.asset?.url, width),
      }))
      .filter((entry) => entry.src)
      .slice(0, type === "donor" ? 4 : undefined);

    list.replaceChildren(...items.map((entry) => {
      const item = document.createElement("li");
      item.className = itemClass;
      const image = document.createElement("img");
      image.className = imageClass;
      image.src = entry.src;
      image.alt = entry.alt;
      image.loading = "lazy";
      image.decoding = "async";
      item.append(image);
      return item;
    }));
    section.hidden = items.length === 0;
    return items.length;
  };

  fetch(url, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error(`Sanity returned ${response.status}`);
      return response.json();
    })
    .then(({ result }) => {
      if (!Array.isArray(result)) return;
      const donors = render(result, "donor", ".site-footer__donors", ".site-footer__donors-grid", "site-footer__donors-item", "site-footer__donors-logo", 320);
      const partners = render(result, "partner", ".site-footer__partners", ".site-footer__sponsor-list", "site-footer__sponsor-item", "site-footer__sponsor-logo", 360);
      const inner = footer.querySelector(".site-footer__inner");
      inner?.classList.toggle("site-footer__inner--without-donors", donors === 0 && partners > 0);
      inner?.classList.toggle("site-footer__inner--without-partners", donors > 0 && partners === 0);
      inner?.classList.toggle("site-footer__inner--without-logos", donors === 0 && partners === 0);
    })
    .catch(() => {
      // Keep the build-time footer when the live API is unavailable.
    });
}
