const fs = require('fs');
const path = require('path');

function formatTitle(slug) {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const langLabels = {
  main: 'Indonesia',
  en: 'English',
  ar: 'العربية'
};

const rootDir = process.cwd();
const langFolders = fs.readdirSync(rootDir).filter(name =>
  name.startsWith('podcast@') && fs.statSync(path.join(rootDir, name)).isDirectory()
);

const availableServers = langFolders.map(folder => {
  const code = folder.replace('podcast@', '');
  return {
    code,
    folder,
    name: langLabels[code] || code.toUpperCase()
  };
});

langFolders.forEach(langFolder => {
  const langDir = path.join(rootDir, langFolder);
  const kategoriDir = path.join(langDir, 'kategori');
  if (!fs.existsSync(kategoriDir)) return;

  const langCode = langFolder.replace('podcast@', '');
  const categoriesList = [];
  const allSeriesList = [];
  const allEpisodesHighlight = [];
  let totalEpisodesCount = 0;

  const categorySlugs = fs.readdirSync(kategoriDir).filter(name =>
    fs.statSync(path.join(kategoriDir, name)).isDirectory()
  );

  categorySlugs.forEach(catSlug => {
    const catPath = path.join(kategoriDir, catSlug);
    const seriesDir = path.join(catPath, 'series');
    if (!fs.existsSync(seriesDir)) return;

    const catName = formatTitle(catSlug);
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
        const serTitle = formatTitle(serSlug);
        const serEndpoint = `kategori/${catSlug}/series/${serSlug}/index.json`;

        totalEpisodesCount += episodes.length;

        const seriesObj = {
          id: firstEp.meta?.series_id || serSlug.replace(/-/g, '_'),
          slug: serSlug,
          title: serTitle,
          category_slug: catSlug,
          category_name: catName,
          desc: firstEp.desc ? firstEp.desc.split('\n')[0] : '',
          thumbnail: firstEp.thumbnail || '',
          author: firstEp.source?.original_author || '',
          total_episodes: episodes.length,
          endpoint: serEndpoint,
          tags: firstEp.meta?.tags || [],
          status: 'published',
          updated_at: lastEp.meta?.time_up || new Date().toISOString()
        };

        seriesList.push(seriesObj);
        allSeriesList.push(seriesObj);

        // Ambil ringkasan tiap episode untuk pencarian global / highlight beranda
        episodes.forEach(ep => {
          allEpisodesHighlight.push({
            id: ep.id,
            title: ep.title,
            episode: ep.meta?.episode || 1,
            thumbnail: ep.thumbnail || '',
            video_id: ep.source?.video_id || '',
            series_slug: serSlug,
            series_title: serTitle,
            category_slug: catSlug,
            series_endpoint: serEndpoint,
            time_up: ep.meta?.time_up || ''
          });
        });
      } catch (err) {
        console.error(`Gagal membaca JSON di ${episodeFile}:`, err.message);
      }
    });

    const categoryIndexData = {
      category: {
        id: `cat_${catSlug.replace(/-/g, '_')}`,
        slug: catSlug,
        name: catName
      },
      series: seriesList
    };

    // 1. Simpan index.json daftar series per kategori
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

  // 2. Simpan index.json daftar semua kategori
  fs.writeFileSync(
    path.join(kategoriDir, 'index.json'),
    JSON.stringify(categoriesList, null, 2)
  );

  // 3. Simpan MASTER index.json di root folder bahasa (podcast@main/index.json, dll.)
  const masterHomeData = {
    server: {
      current: langCode,
      folder: langFolder,
      name: langLabels[langCode] || langCode.toUpperCase(),
      available_servers: availableServers
    },
    stats: {
      total_categories: categoriesList.length,
      total_series: allSeriesList.length,
      total_episodes: totalEpisodesCount
    },
    categories: categoriesList,
    series: allSeriesList,
    episodes_index: allEpisodesHighlight
  };

  fs.writeFileSync(
    path.join(langDir, 'index.json'),
    JSON.stringify(masterHomeData, null, 2)
  );

  console.log(`Berhasil memperbarui master, kategori & series index untuk ${langFolder}`);
});
