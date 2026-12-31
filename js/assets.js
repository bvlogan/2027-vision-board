
const EMBEDDED_ASSETS = {};
const assetUrl = path => EMBEDDED_ASSETS[path] || path;
const embeddedMarkup = markup => markup.replace(/src="(assets\/[^"]+)"/g, (_,path) => 'src="'+assetUrl(path)+'"');
document.querySelectorAll('[data-local-src]').forEach(el=>el.src=assetUrl(el.dataset.localSrc));
