export function mountCatalog(brandSelect, renderResults, products) {
  const brand = () => new URL(location.href).searchParams.get('brand') || '';
  const updateChip = () => { brandSelect.value = brand(); };
  const refresh = () => renderResults(products.filter(p => !brand() || p.brand === brand()));

  brandSelect.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set('brand', brandSelect.value);
    history.pushState({}, '', url);
    refresh();
  };
  window.addEventListener('popstate', updateChip);
  updateChip();
  refresh();
}
