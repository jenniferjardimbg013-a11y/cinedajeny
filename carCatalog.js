export const FEATURED_CAR_IMAGE = 'maserati';

const carImages = {
  maserati: require('./assets/carro-maserati.jpg'),
  carro2: require('./assets/carro2.jpg'),
  carro3: require('./assets/carro3.jpg'),
  carro4: require('./assets/carro4.jpg'),
  carro5: require('./assets/carro5.jpg'),
  carro6: require('./assets/carro6.jpg'),
  carrob: require('./assets/carrob.jpg'),
  carro8: require('./assets/carro8.jpg'),
  carro9: require('./assets/carro9.jpg'),
  carro10: require('./assets/carro10.jpg'),
  carr023: require('./assets/carr023.jpg'),
  carro21: require('./assets/carro21.jpg'),
  carro20: require('./assets/carro20.jpg'),
  carro18: require('./assets/carro18.jpg'),
  carro16: require('./assets/carro16.jpg'),
  carro14: require('./assets/carro14.jpg')
};

export function getCarImageSource(imageUri) {
  return carImages[imageUri] || (imageUri ? { uri: imageUri } : null);
}

export const CAR_CATALOG = [
  [
    'Ford GT', 'Ford', 'Superesportivo', 2017, 647, 'carro2',
    'Ford_GT', 'Ford+GT+running+and+sound'
  ],
  [
    'GR010 Hybrid', 'Toyota Gazoo Racing', 'Protótipo de pista', 2021, 680, 'carro3',
    'Toyota_GR010_Hybrid', 'Toyota+GR010+Hybrid+on+track'
  ],
  [
    'Plymouth Superbird #43', 'Plymouth', 'GT', 1970, 425, 'carro4',
    'Plymouth_Superbird', 'Plymouth+Superbird+43+Richard+Petty'
  ],
  [
    'Ferrari F430', 'Ferrari', 'Superesportivo', 2008, 490, 'carro5',
    'Ferrari_F430', 'Ferrari+F430+racing'
  ],
  [
    'Lamborghini Aventador SVJ', 'Lamborghini', 'Superesportivo', 2019, 770, 'carro6',
    'Lamborghini_Aventador', 'Lamborghini+Aventador+SVJ+review'
  ],
  [
    'Porsche 356', 'Porsche', 'GT', 1964, 95, 'carrob',
    'Porsche_356', 'Porsche+356+racing'
  ],
  [
    'Lamborghini Huracán GT3 EVO', 'Lamborghini', 'Protótipo de pista', 2023, 620, 'carro8',
    'Lamborghini_Hurac%C3%A1n', 'Lamborghini+Huracan+GT3+EVO+on+track'
  ],
  [
    'Ferrari F355 Challenge', 'Ferrari', 'GT', 1995, 380, 'carro9',
    'Ferrari_F355', 'Ferrari+F355+Challenge+racing'
  ],
  [
    'Alpine A110', 'Alpine', 'GT', 1971, 180, 'carro10',
    'Alpine_A110', 'Alpine+A110+classic+racing'
  ],
  [
    'McLaren 650S GT3', 'McLaren', 'GT de corrida', 2015, 500, 'carr023',
    'McLaren_650S_GT3', 'McLaren+650S+GT3+on+track',
    'McLaren GT3 preparado para corrida, com aerodinâmica agressiva e grande estabilidade em alta velocidade.'
  ],
  [
    'Porsche 911 GT3 R', 'Porsche', 'GT de corrida', 2023, 520, 'carro21',
    'Porsche_911_GT3_R', 'Porsche+911+GT3+R+racing',
    'Porsche de competição inspirado no 911, projetado para resistência, precisão e disputas em circuitos.'
  ],
  [
    'BMW E30 Drift', 'BMW', 'Drift', 1991, 280, 'carro20',
    'BMW_M3', 'BMW+E30+drift+racing',
    'Clássico BMW de drift com visual esportivo, leveza e grande capacidade de derrapagem controlada.'
  ],
  [
    'BMW Drift', 'BMW', 'Drift', 1990, 300, 'carro18',
    'BMW_M3', 'BMW+drift+racing+smoke',
    'BMW preparado para demonstrações de drift, com pneus fumegantes e carroceria personalizada.'
  ],
  [
    'McLaren 720S GT3', 'McLaren', 'GT de corrida', 2019, 550, 'carro16',
    'McLaren_720S_GT3', 'McLaren+720S+GT3+racing',
    'McLaren GT3 com alta carga aerodinâmica, aceleração forte e detalhes de competição.'
  ],
  [
    'McLaren de corrida', 'McLaren', 'GT de corrida', 2018, 530, 'carro14',
    'McLaren_650S_GT3', 'McLaren+GT3+racing',
    'McLaren de corrida vermelho, equipado para alta performance em circuitos e eventos de pista.'
  ]
].map(([name, make, category, year, power_hp, image_uri, article, video, description = '']) => ({
  name,
  make,
  category,
  year,
  power_hp,
  description,
  image_uri,
  link_url: `https://pt.wikipedia.org/wiki/${article}`,
  video_url: `https://www.youtube.com/results?search_query=${video}`
}));
