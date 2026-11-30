const fs = require('fs');
const path = require('path');

// Fungsi mengubah slug "kisah-nabi-dan-rasul" menjadi "Kisah Nabi Dan Rasul"
function formatTitle(slug) {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const rootDir = process.cwd();
// Deteksi otomatis semua folder bahasa seperti podcast@main, podcast@en, podcast@ar
const langFolders = fs.readdirSync(rootDir).filter(name =>
  name.startsWith('podcast@') && fs.statSync(path.join(rootDir, name)).isDirectory()
);

langFolders.forEach(langFolder => {
  const kategoriDir = path.join(rootDir, langFolder, 'kategori');
  if (!fs.existsSync(kategoriDir)) return;

  const categoriesList = [];
  const categorySlugs = fs.readdirSync(kategoriDir).filter(name =>
    fs.statSync(path.join(kategoriDir, name)).isDirectory()
  );

  categorySlugs.forEach(catSlug => {
    const catPath = path.join(kategoriDir, catSlug);
    const seriesDir = path.join(catPath, 'series');
    if (!fs.existsSync(seriesDir)) return;

    const seriesList = [];
    const seriesSlugs = fs.readdirSync(seriesDir).filter(name =>
      fs.statSync(path.join(seriesDir, name)).isDirectory()
    );

    seriesSlugs.forEach(serSlug => {
      const episodeFile = path.join(seriesDir, serSlug, 'index.json');
      if (!fs.existsSync(episodeFile)) return;

      try {
        const episodes = JSON.parse(fs.readFileSync(episodeFile, 'utf8'));
        if (!Array.isArray(episodes) || episodes.length === 0) return;

        const firstEp = episodes[0];
        const lastEp = episodes[episodes.length - 1];

        seriesList.push({
          id: firstEp.meta?.series_id || serSlug.replace(/-/g, '_'),
          slug: serSlug,
          title: formatTitle(serSlug),
          desc: firstEp.desc ? firstEp.desc.split('\n')[0] : '',
          thumbnail: firstEp.thumbnail || '',
          author: firstEp.source?.original_author || '',
          total_episodes: episodes.length,
          endpoint: `kategori/${catSlug}/series/${serSlug}/index.json`,
          tags: firstEp.meta?.tags || [],
          status: 'published',
          updated_at: lastEp.meta?.time_up || new Date().toISOString()
        });
      } catch (err) {
        console.error(`Gagal membaca JSON di ${episodeFile}:`, err.message);
      }
    });

    const catName = formatTitle(catSlug);
    const categoryIndexData = {
      category: {
        id: `cat_${catSlug.replace(/-/g, '_')}`,
        slug: catSlug,
        name: catName
      },
      series: seriesList
    };

    // Simpan index.json daftar series per kategori
    fs.writeFileSync(
      path.join(catPath, 'index.json'),
      JSON.stringify(categoryIndexData, null, 2)
    );

    categoriesList.push({
      id: `cat_${catSlug.replace(/-/g, '_')}`,
      slug: catSlug,
      name: catName,
      thumbnail: seriesList[0]?.thumbnail || '',
      total_series: seriesList.length,
      endpoint: `kategori/${catSlug}/index.json`,
      status: seriesList.length > 0 ? 'published' : 'coming_soon'
    });
  });

  // Simpan index.json daftar semua kategori
  fs.writeFileSync(
    path.join(kategoriDir, 'index.json'),
    JSON.stringify(categoriesList, null, 2)
  );
  console.log(`Berhasil memperbarui indeks untuk ${langFolder}`);
});
