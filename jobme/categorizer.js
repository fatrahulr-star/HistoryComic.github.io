(function (global) {
  'use strict';

  const DEFAULT_CATEGORIES = [
    {
      id: 'birthday',
      name: 'Kue Ulang Tahun (Birthday Cake)',
      group: 'food',
      color: '#C25E2E',
      catalog: [
        'Bdy 12 95k',
        'Bdy 12 korean 100k',
        'Bdy 12 doggy 165k',
        'Bdy 12 Flowers 125k',
        'Bdy 15 165k',
        'Bdy 15 spesial 220k',
        'Bdy 20 ⚪ (Bulat) 240k',
        'Bdy 20 ⚪ (Bulat) Character 285k',
        'Bdy 20 ⬜ (Kotak) 260k',
        'Bdy 20 ⬜ (Kotak) Character 320k',
        'Bdy 20 🤍 (Love) 270k',
        'Bdy 20 Beruang 320k',
        'Bdy 20 ⚪ (Bulat) Kakek Nenek 310k',
        'Bdy 20 ⬜ (kotak) kakek nenek 345k',
        'Bdy 24 ⚪ (Bulat) 350k',
        'Bdy 24 ⚪ (Bulat) Koin 320k',
        'Bdy 24 ⬜ (Kotak) 365k',
        'Bdy 24 ⬜ (Kotak) Koin 400k',
        'bdy 2 model 200k',
        'Kue Bogel 40k',
        'Pudding Cake UK 15 150k',
        'Pudding Cake Uk 20 250k',
        'Full Puding UK 15 120k',
        'Full Puding UK 20 220k',
        'Cheesecake Lotus uk 15 195k',
        'Cheesecake Blueberry 15 195k',
        'Cheesecake Strawberry15 195k',
        'Triple Mouse uk 15 195k',
        'Coklat Mouse uk 15 195k',
        'Mango mouse UK 15 150k',
        'Strawberry Mouse UK 15 195k',
        'Yogurt Cake 195k',
        'Cake Dollar 220k',
        'Brownis Bdy 150k',
        'Mouse 8 Variant 285k',
        'Jeju Mango 100k',
        'Klepon Cake 100k',
        'Opera Cake 165K',
        'Layer Cake 2 Rasa 100k',
        'Opera X Jeju 295k',
        'london layer cake 300k',
        'Pinata Cake 250k',
        'Mini Birthday Cake - Birthday Mini 50k',
        'Mouse 5 Variant'
      ],
      keywords: [
        'bdy', 'birthday', 'ultah', 'ulang tahun', 'tart', 'kue bogel',
        'full puding', 'yogurt cake', 'cake dollar', 'brownis bdy', 'brownies bdy',
        'mouse 8 variant', 'mousse 8 variant', 'mouse 5 variant', 'mousse 5 variant',
        'jeju mango', 'klepon cake', 'opera cake', 'opera x jeju', 'layer cake 2 rasa',
        'pinata cake', 'mini birthday', 'birthday mini', 'mini cake', 'bento cake',
        'korean cake', 'kakek nenek', 'bulat nenek', 'beruang', '2 model'
      ]
    },
    {
      id: 'lapis_cake',
      name: 'Lapis Cake',
      group: 'food',
      color: '#B45309',
      catalog: [
        'Lapis Potongan - Surabaya 15k',
        'Lapis Legit - Potongan 15k',
        'Lapis Prunes 20k',
        'Lapis Coklat 15k',
        'Lapis Susu 15k',
        'Lapis Pandan 15k',
        'Lapis Balacan 15k',
        'Lapis Philiphin 15k',
        'bolu gulung mocha gluten free 10k',
        'Gulung Ketan Slice 10k',
        'Gulung Keju Slice 10k',
        'Gulung Mocca Slice 10k',
        'Gulung Coklat Slice 10k',
        'Gulung Redvelvet Slice 10k',
        'Banana Coklat Cake Slice 10k',
        'Redvelvet Cheesecake Slice 10k',
        'Chocolate Cheesecake Slice 10k',
        'Bolu Jadoel 3 Rasa 10k',
        'Bolu Mentega 3 Rasa 10k',
        'Tiger Roll Variasi 10k',
        'Marmer potongan wisman 10k',
        'Marmer potongan crumble 15k',
        'Chiffon Cake 8k',
        'Brownis Kukus Coklat Slice',
        'Gulung pistacio',
        'Cake Special Floss'
      ],
      keywords: [
        'lapis potongan', 'lapis legit', 'lapis sby', 'lapis surabaya', 'lapis coklat',
        'lapis susu', 'lapis pandan', 'lapis balacan', 'lapis philiphin', 'legit balacan',
        'legit susu', 'gluten free', 'gulung ketan slice', 'gulung keju slice',
        'gulung mocca slice', 'gulung moca slice', 'gulung coklat slice', 'gulung redvelvet slice',
        'banana coklat cake slice', 'redvelvet cheesecake slice', 'chocolate cheesecake slice',
        'jadoel 3 rasa', 'jadul 3 rasa', 'mentega 3 rasa', 'tiger roll',
        'marmer potongan', 'chiffon cake', 'sifon', 'brownis kukus', 'brownies kukus',
        'gulung pistacio', 'gulung pistachio', 'cake special floss', 'special floss'
      ]
    },
    {
      id: 'pudding_cake',
      name: 'Pudding Cake',
      group: 'food',
      color: '#D97706',
      catalog: [
        'Puding Cake Potongan 5k',
        'Pudding Rainbow 13k',
        'Pudding Biji Selasih 13k',
        'Pudding Kelapa 13k',
        'Pudding Soya 12k',
        'Pudding Mooncake Talas 10k',
        'Pudding Sutra Coklat 20k',
        'Pudding jeruk 13k',
        'puding brownis 20k',
        'Matcha Melted 15k',
        'strwbrry mini shortcake 25k',
        'Mouse Cheese Keju 35k',
        'Pudding Kelapa Pandan',
        'Pudding Cincau',
        'Pudding Sutra cincau',
        'Pudding Sutra Oreo',
        'Hokkaido Pannacota'
      ],
      keywords: [
        'puding', 'pudding', 'matcha melted', 'mini shortcake', 'strwbrry mini shortcake',
        'strawberry mini shortcake', 'mouse cheese keju', 'mousse cheese keju',
        'hokkaido pannacota', 'pannacota', 'panna cotta'
      ]
    },
    {
      id: 'dessert_cake',
      name: 'Dessert Cake',
      group: 'food',
      color: '#7C3AED',
      catalog: [
        'Dessert Cake Thailand',
        'Dessert Kelapa 35k',
        'Dessert Box - Coklat 45k',
        'Dessert Box - Coklat Oreo 45k',
        'Dessert Box - Redvelvet 45k',
        'Dessert Box - Mocca 45k',
        'Dessert Box - Matcha 45k',
        'Dessert Box - Talas 45k'
      ],
      keywords: [
        'dessert cake', 'dessert kelapa', 'dessert box', 'dessert coklat',
        'dessert moca', 'dessert mocca', 'dessert matcha', 'dessert talas',
        'dessert redvelvet'
      ]
    },
    {
      id: 'coffee',
      name: 'Coffee & Minuman',
      group: 'food',
      color: '#78350F',
      catalog: [
        'Kopi Dibagi - Hitam 15k',
        'Kopi Dibagi - Jadul 15k',
        'Kopi Dibagi - Aren 15k',
        'Kopi Dibagi - Aren Less Sugar 15k',
        'Kopi Dibagi - Milksunrise 15k',
        'Kopi Dibagi - Chocolate 18k',
        'Kopi Dibagi - Air Mineral Amin 5k',
        'Kopi Dibagi - Taro With Grass Jelly',
        'Kopi Dibagi - Thai Tea With Grass Jelly'
      ],
      keywords: [
        'kopi dibagi', 'kopi aren', 'kopi hitam', 'kopi jadul', 'milksunrise',
        'air mineral amin', 'air amin', 'taro with grass jelly', 'thai tea with grass jelly',
        'coffee', 'coffe', 'kopi '
      ]
    },
    {
      id: 'slice_cake',
      name: 'Slice Cake',
      group: 'food',
      color: '#EA580C',
      catalog: [
        'Cake Potongan - Coklat Cake 15k',
        'Cake Potongan - Moca Cake 15k',
        'Cake Potongan - Red Velvet 15k',
        'Cake Potongan - Rainbow 15k',
        'Cake Potongan - Keju Pandan 15k',
        'Cake Potongan - Pandan Vanilla 15k',
        'Cake Potongan - Pandan Caramel 15k',
        'Cake Potongan - Taro 15k'
      ],
      keywords: [
        'cake potongan', 'kue potong', 'slice coklat', 'slice moca', 'slice mocca',
        'slice rainbow', 'slice redvelvet', 'slice red velvet', 'slice keju pandan',
        'slice pandan', 'slice taro'
      ]
    },
    {
      id: 'layer_pancake',
      name: 'Layer Pancake',
      group: 'food',
      color: '#DB2777',
      catalog: [
        'Layer Pancake - Oreo 20k',
        'Layer Pancake - Tiramisu 20k',
        'Layer Pancake - Matcha 20k',
        'Layer Pancake - Strawberry 20k',
        'Layer Pancake - Rainbow 20k'
      ],
      keywords: [
        'layer pancake', 'pancake', 'mille crepes', 'crepes'
      ]
    },
    {
      id: 'bolu',
      name: 'Bolu',
      group: 'food',
      color: '#A16207',
      catalog: [
        'Brownis Mois - Coklat 65k',
        'Brownis Mois - Keju 65k',
        'Mois Cake - Fla 65k',
        'Mois Cake - Panggang Coklat 65k',
        'Mois Cake - Panggang Almond 65k',
        'Bolu Gulung Cokelat 95k',
        'Bolu Gulung Mocca 95k',
        'Bolu Gulung Pandan 95k',
        'Bolu Gulung Nanas 95k',
        'Bolu Gulung Talas 95k',
        'Bolu Jadoel - Coklat 70k',
        'Bolu Jadoel - Keju 70k',
        'Bolu Jadoel - Coklat + Keju 70k',
        'Brownis Loyang - Brownis Coklat 65k',
        'Brownis Loyang - Brownis Red Velvet 65k',
        'Bolu Jerman - Coklat 60k',
        'Bolu Jerman - Keju 60k',
        'Bolu Sby Pandan 75k',
        'Bolu Sby Ekonomis 75k',
        'Lapis Prunes 85k',
        'Lapis Gulung Coklat 70k',
        'Banana Cake Classic 40k',
        'Castella Cheese Cake 40k',
        'Japanese Cotton cheese 45k'
      ],
      keywords: [
        'brownis mois', 'brownies mois', 'mois cake', 'moist coklat', 'moist keju', 'moist pc',
        'bolu gulung', 'gulung coklat', 'gulung moca', 'gulung mocca', 'gulung pandan',
        'gulung nanas', 'gulung talas', 'bolu jadoel', 'jadul coklat', 'jadul keju', 'jadul mix',
        'brownis loyang', 'brownies loyang', 'lotang redvelvet', 'bolu jerman', 'jerman keju',
        'jean coklat', 'bolu sby', 'sby pandan', 'sby ekonomis', 'sby prunes',
        'lapis gulung', 'banana cake classic', 'castella', 'japanese cotton', 'japanese cheesecake',
        'ketan hitam', 'bolu '
      ]
    },
    {
      id: 'dessert',
      name: 'Dessert',
      group: 'food',
      color: '#9333EA',
      catalog: [
        'Minicake Cream Susu 50k',
        'london layer cake 45k',
        'Kue Sus 10.000 - Coklat',
        'Kue Sus 10.000 - Vanilla',
        'Kue Sus 10.000 - Strawberry',
        'Mochi coklat 20k',
        'Mochi Coklat Kunafa 40k',
        'Chewy Bomb Dubai 48k',
        'premium ube chewy cookie 40k',
        'Kunafa Dubai Coklat 175k',
        'Lava Cake 20k',
        'Banana Chochochip 10k',
        'Bolu Ketan Hitam Keju 10k',
        'Brownis Diet 28k',
        'Lolipop Meses 5k',
        'Pop Cake Ice Cream 25k',
        'Cupcake Cream - Cuccake Chocolate 20k',
        'Cupcake Cream - Cupcake Redvelvet 20k'
      ],
      keywords: [
        'minicake cream susu', 'kue sus', 'sus stroberi', 'sus strawberry', 'sus vanilla', 'sus coklat',
        'mochi coklat', 'mochi', 'chewy bomb', 'chewy ube', 'ube chewy', 'kunafa dubai',
        'lava cake', 'banana chochochip', 'banana chocochip', 'ketan hitam keju',
        'brownis diet', 'brownies diet', 'lolipop meses', 'pop cake', 'cupcake', 'cuccake'
      ]
    },
    {
      id: 'fusion_chef',
      name: 'Fusion by Chef',
      group: 'food',
      color: '#4F46E5',
      catalog: [
        'Cheese Cake - Cheesecake Lotus Biscoff 28k',
        'Cheese Cake - Cheesecake Blueberry 28k',
        'Cheese Cake - Cheesecake Strawberry 28k',
        'Cheese Cake - jelly-an Cheesecake 28k',
        'Cheese Cake - Cheesecake ube 28k',
        'Brownis Cheese Cake 28k',
        'Brownies Cheesecake Matcha 28k',
        'Fusion By Chef - Mocca Nougat 35k',
        'Fusion By Chef - Nastar Cake 35k',
        'Fusion By Chef - Triple Chocolate Mousse Cake 35k',
        'Fusion By Chef - Premium Chocolate Cake 20k',
        'Premium Slice Cake - Mango Mousse Cake 20k'
      ],
      keywords: [
        'fusion by chef', 'premium slice', 'cheesecake', 'cheese cake',
        'mocca nougat', 'moca nougat', 'nastar cake', 'triple chocolate mousse',
        'triple coklat mousse', 'premium chocolate cake', 'mango mousse',
        'mousse tom jerry', 'mousse coklat', 'mousse mango', 'strawberry mousse',
        'coklat mousse'
      ]
    },
    {
      id: 'kerupuk_cookies',
      name: 'Kerupuk & Cookies',
      group: 'food',
      color: '#059669',
      catalog: [
        'Krisma Food 125k',
        'Kacang Bali 45k',
        'Kacang Bali Premium 45k',
        'Keripik Pedas Krez 28k',
        'Snack - Mie Lidi Promo 8k',
        'Snack - Mie Lidi 20k',
        'gehel panjang (new) 28k',
        'Rambut Nene 20k',
        'Snack - Crystal candy 17k',
        'Snack - Jelly Kupas 20k',
        'Snack - Dodol Rumput Laut Viral 25k',
        'Ma ida Kacang Sembunyi 40k',
        'Ma ida Stik Keju 35k',
        'Ma ida Stik Bawang 26k',
        'Ma ida Stik Ubi Ungu 35k',
        'Almond Crispy Matcha Karlina 48k',
        'Almond Crispy Keju Karlina 48k',
        'Almond Crispy Coklat Karlina 48k',
        'Almond Crispy Original Karlina 48k',
        'Keripik Talas Pedas 42k',
        'Pisang Keju Susu 40k',
        'Kacang Mix 23k',
        'Snack Seblak Mix 18k',
        'Gabus Keju 95gr',
        'Seblak Genteng 18k',
        'Keripik Pisang Manis 35k',
        'Keripik Pisang Asin 28k',
        'Keripik Pisang Koin 30k',
        'Simping 35k',
        'Rengginang 37k',
        'Kerupuk Bangka 25k',
        'kerupuk tepung 15k',
        'kerupuk tempe bucket 20k',
        'Kue Susu 45k',
        'Kue Kacang Original 45k',
        'Kue Kacang Gula Aren 45k',
        'Sagu Coklat 45k',
        'Sagu Keju 55k',
        'sagu talas 35k',
        'Sweetatoes Madu 15k',
        'Sweetatoes Ubi Ungu 15k',
        'Si Mbul Makaroni 15k',
        'Si Mbul Basreng 18k',
        'Cookies 2025 - Sagu Original 45k',
        'Cookies 2025 - Cookies Kacang 40k',
        'Cookies 2025 - Soes Coklat 40k',
        'Cookies 2025 - Meringue',
        'Cookies 2025 - Choco Chip 45k',
        'Cookies 2025 - Bagelan Bulat',
        'Cookies 2025 - Opak Balado Jeruk',
        'Cookies 2025 - Soes Panjang',
        'Cookies 2025 - Jely Kurma',
        'Cookies 2025 - Strawberry Cheese 65k',
        'Cookies 2025 - Almond Sereal Gandum 45k',
        'Cookies 2025 - Sagu Pendek',
        'Cookies 2025 - Kacang Koro Balado',
        'Cookies 2025 - Lidah Kucing 40k',
        'Cookies 2025 - Yogurt Cookies 35k',
        'Cookies 2025 - Chui Kao So 45k',
        'Sagu Keju Premium 65k',
        'Cookies 2025 - Cookie 2 Variant 60k',
        'Cookies Kembang Bunga',
        'Cookies Klepon 45k',
        'Sina Cake Cookies 2025 - Putri Salju pandan 40k',
        'Sina Cake Cookies 2025 - Cookies Mette 40k',
        'Sina Cake Cookies 2025 - Kastengel 65k',
        'Sina Cake Cookies 2025 - Nastar Nanas 95k',
        'cookies gula aren',
        'Cookies Redvelvet 40k',
        'Strawberry Crunch 80k',
        'Kembang Sakura 25k',
        'Mixed Fruit Chips 75k',
        'Keripik Pedas Aling',
        'Mie Lidi Krezz 5k',
        'Snack - Keripik Buah',
        'Snack - Kriyuk! Keripik Bawang Gluten Free',
        'Snack - Kriyuk! Keripik Bawang Vegan',
        'Snack - Kriyuk! Keripik Keju',
        'Snack - Cashew Chili Lime',
        'Snack - Cashew Salted Garlic',
        'Snack Supershrooms - Flaming Hot',
        'Snack Supershrooms - Sour Cream & Onion',
        'Snack Supershrooms - Truffle',
        'mooncake karlina 52k - kacang hijau',
        'mooncake karlina 52k - pandan',
        'mooncake karlina 52k - durian',
        'mooncake karlina 52k - mix nut',
        'mooncake karlina 52k - wijen hitam',
        'mooncake karlina 52k - redbean',
        'mooncake karlina 52k - greentea',
        'mooncake karlina 58k - redbean telur asin',
        'mooncake karlina 58k - wijen hitam telur asin',
        'mooncake karlina 58k - mix nut telur asin',
        'mooncake karlina 58k - kacang hijau telur asin',
        'mooncake karlina 58k - lotus'
      ],
      keywords: [
        'krisma food', 'kacang bali', 'keripik', 'mie lidi', 'gehel panjang', 'rambut nene',
        'crystal candy', 'jelly kupas', 'dodol rumput laut', 'ma ida', 'almond crispy',
        'pisang keju susu', 'kacang mix', 'seblak', 'gabus keju', 'simping', 'rengginang',
        'kerupuk', 'kue susu', 'kue kacang', 'sagu coklat', 'sagu keju', 'sagu talas',
        'sagu original', 'sagu pendek', 'sweetatoes', 'si mbul', 'makaroni', 'basreng',
        'cookies 2025', 'sina cake cookies', 'putri salju', 'cookies mette', 'kastengel',
        'nastar nanas', 'lidah kucing', 'chui kao so', 'bagelan', 'opak balado',
        'soes coklat', 'soes panjang', 'jely kurma', 'meringue', 'choco chip',
        'almond sereal', 'kacang koro', 'yogurt cookies', 'kembang bunga', 'cookies klepon',
        'cookies gula aren', 'cookies redvelvet', 'strawberry crunch', 'kembang sakura',
        'mixed fruit chips', 'kriyuk', 'cashew', 'supershrooms', 'mooncake karlina',
        'telur asin', 'kacang hijau', 'wijen hitam', 'mix nut', 'redbean'
      ]
    },
    {
      id: 'snack_cookies',
      name: 'Snack & Cookies',
      group: 'food',
      color: '#E11D48',
      catalog: [
        'Snack Sina 5k - Pidi muter',
        'Snack Sina 5k - lolipop gummy',
        'Snack Sina 5k - permen gelang',
        'Snack Sina 5k - sweet lolipop (skull)',
        'Cookie - Cookie 15.000',
        'Cookie - Cookie 20.000',
        'Lolipop - Rp 5.000',
        'Lolipop - Rp 10.000',
        'Lolipop Gummy 5k',
        'Lolipop Mania 10k',
        'Coklat Mania 10k',
        'Permen 1.000',
        'Permen 10.000',
        'Permen 15.000',
        'Cho Cho Joy 28k',
        'Chocojoy Mini 10k',
        'Kawe Chocojoy 10k',
        'Music lolipop 38k',
        'Sagonku 18k',
        'Chupa MelodyPops 20k',
        'Chupa Water Dinos 20k',
        'Marshmellow - Rp 5.000',
        'Marshmellow - Rp 8.000',
        'Marsh Mellow 15k',
        'Banana Botol 5k',
        'Bubble Gum Tennis',
        'Permen Keras 5k',
        'Permen Windmill 8k',
        'Chupachups Melody 10k',
        'Permen Jely 5k',
        'Permen Pesawat 8k',
        'Cookie jumbo matcha/coklat',
        'Cookie mochi coklat',
        'Rock Coklat'
      ],
      keywords: [
        'snack sina', 'pidi muter', 'lolipop', 'lollipop', 'coklat mania', 'permen',
        'cho cho joy', 'chocojoy', 'sagonku', 'chupa', 'chupachups', 'marshmellow',
        'marsh mellow', 'marshmallow', 'banana botol', 'bubble gum', 'cookie jumbo',
        'cookie mochi', 'rock coklat', 'cookies 15k', 'cookie - cookie', 'cookie 15', 'cookie 20'
      ]
    },
    {
      id: 'lilin_jual',
      name: 'Lilin Jual',
      group: 'accessory',
      color: '#0284C7',
      catalog: [
        'Lilin Rp. 8.000',
        'Lilin Rp. 10.000',
        'Lilin Rp. 11.000',
        'Lilin Rp. 13.000',
        'Character Candels - Rp 15.000',
        'Character Candels - Rp. 18.000',
        'Character Candels - Rp 20.000',
        'Character Candels - Rp 21.000',
        'Character Candels - Rp 25.000',
        'Character Candels - Rp 26.000',
        'Character Candels - Rp 27.000',
        'Character Candels - Rp 28.000',
        'Lilin Angka 0',
        'Lilin Angka 1',
        'Lilin Angka 2',
        'Lilin Angka 3',
        'Lilin Angka 4',
        'Lilin Angka 5',
        'Lilin Angka 6',
        'Lilin Angka 7',
        'Lilin Angka 8',
        'Lilin Angka 9',
        'Free Candles - 0',
        'Free Candles - 1',
        'Free Candles - 2',
        'Free Candles - 3',
        'Free Candles - 4',
        'Free Candles - 5',
        'Free Candles - 6',
        'Free Candles - 7',
        'Free Candles - 8',
        'Free Candles - 9',
        'KOGEN Number Candles - 0',
        'KOGEN Number Candles - 1',
        'KOGEN Number Candles - 2',
        'KOGEN Number Candles - 3',
        'KOGEN Number Candles - 4',
        'KOGEN Number Candles - 5',
        'KOGEN Number Candles - 6',
        'KOGEN Number Candles - 7',
        'KOGEN Number Candles - 8',
        'KOGEN Number Candles - 9'
      ],
      keywords: [
        'lilin', 'candle', 'candels', 'candles', 'kogen number', 'free candles', 'character candels'
      ]
    },
    {
      id: 'bucket',
      name: 'Bucket',
      group: 'accessory',
      color: '#EC4899',
      catalog: [
        'Bunga 25k',
        'Bucket - 35k',
        'Bucket - 50.000',
        'Bucket - 60k Teacher day',
        'Bucket - 195.000',
        'Bucket - 250.000',
        'Bucket - 275.000',
        'Bucket - 350.000',
        'Bucket - 385.000',
        'Bucket - 395.000',
        'Bucket - 400.000'
      ],
      keywords: [
        'bucket -', 'bucket bunga', 'bouquet', 'buket', 'bunga 25k', 'teacher day'
      ]
    },
    {
      id: 'perlengkapan',
      name: 'Perlengkapan Ulang Tahun',
      group: 'accessory',
      color: '#0D9488',
      catalog: [
        'Totebag Sinacake - Totebag (Besar) 8k',
        'Totebag Sinacake - Totebag (Kecil) 6k',
        'Kartu Ucapan - Kartu 5.000',
        'Kartu Ucapan - Kartu 8.000',
        'Banner - Banner HBD 15.000',
        'Banner - Banner 25k',
        'Banner - Banner 40k',
        'Cake Topper - Topper 40k',
        'Cake Topper - Topper Hbd Mrc 10k',
        'Cake Topper - Topper Anniversary Mrc 10k',
        'Cake Topper - Topper Karakter 15k',
        'Balon - Ballon 10.000',
        'Balon - Ballon 15.000',
        'Balon - Ballon 40.000',
        'balon paket 25k',
        'Balon - Ballon Premium MRC',
        'Balon - Ballon Premium 100',
        'Tirai Plastik - Tirai 25.000',
        'paket 49k',
        'Paket 59.000',
        'Conveti - Rp 15.000',
        'Conveti - Rp 30.000',
        'Conveti - Rp 38.000',
        'Snow Spray 15k',
        'Terompet 8k',
        'Korek Api 5k',
        'Piring Kertas 4k',
        'Garpu 3k',
        'Topi HBD 25k',
        'Pompa Balon 15k',
        'Parcel piring 350k',
        'Parcel piring 450k',
        'Papan Coklat Free'
      ],
      keywords: [
        'totebag', 'tote bag', 'kartu ucapan', 'kartu 5', 'kartu 8', 'banner',
        'cake topper', 'topper', 'balon', 'ballon', 'balloon', 'tirai plastik', 'tirai ',
        'paket 49k', 'paket 59', 'conveti', 'confetti', 'konfeti', 'snow spray',
        'terompet', 'korek api', 'piring kertas', 'garpu', 'sendok', 'pisau',
        'stiker', 'sticker', 'sabun', 'topi hbd', 'topi ultah', 'topi bdy',
        'pompa balon', 'parcel piring', 'papan coklat', 'papan cokelat',
        'papan ucapan', 'goodie bag', 'paper bag', 'pita'
      ]
    },
    {
      id: 'lainnya',
      name: 'Belum Terkategori / Lainnya',
      group: 'food',
      color: '#64748B',
      catalog: [],
      keywords: []
    }
  ];

  // Build fast lookup maps from catalog entries (both exact-normalized and price-stripped)
  function normalizeForLookup(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[●◉⚫⭕⚪]/g, 'bulat')
      .replace(/[■⬛◼▪⬜]/g, 'kotak')
      .replace(/🤍/g, 'love')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripPriceTokens(normStr) {
    return normStr
      .replace(/\brp\s*\d+(?:\s*000)?\b/g, ' ')
      .replace(/\b\d+k\b/g, ' ')
      .replace(/\b\d+\s*000\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const EXACT_CATALOG_MAP = new Map();
  const NO_PRICE_CATALOG_MAP = new Map();
  const AMBIGUOUS_NO_PRICE = new Set();

  DEFAULT_CATEGORIES.forEach(cat => {
    (cat.catalog || []).forEach(entry => {
      const fullNorm = normalizeForLookup(entry);
      if (fullNorm && !EXACT_CATALOG_MAP.has(fullNorm)) {
        EXACT_CATALOG_MAP.set(fullNorm, cat.id);
      }
      const noPrice = stripPriceTokens(fullNorm);
      if (noPrice) {
        if (NO_PRICE_CATALOG_MAP.has(noPrice) && NO_PRICE_CATALOG_MAP.get(noPrice) !== cat.id) {
          AMBIGUOUS_NO_PRICE.add(noPrice);
        } else {
          NO_PRICE_CATALOG_MAP.set(noPrice, cat.id);
        }
      }
    });
  });

  // Remove ambiguous price-stripped entries (like "lapis prunes" 20k vs 85k, "london layer cake" 300k vs 45k)
  AMBIGUOUS_NO_PRICE.forEach(k => NO_PRICE_CATALOG_MAP.delete(k));

  const DETECTION_ORDER = [
    'lilin_jual',
    'bucket',
    'perlengkapan',
    'coffee',
    'layer_pancake',
    'dessert_cake',
    'pudding_cake',
    'birthday',
    'fusion_chef',
    'lapis_cake',
    'slice_cake',
    'bolu',
    'dessert',
    'kerupuk_cookies',
    'snack_cookies'
  ];

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function matchesKeyword(lowerName, keyword) {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return false;
    if (kw.length <= 4) {
      const re = new RegExp('(^|[\\s\\-\\/\\(])' + escapeRegex(kw) + '($|[\\s\\-\\/\\)\\.])', 'i');
      return re.test(lowerName);
    }
    return lowerName.includes(kw);
  }

  function classifyItem(itemName, customOverrides, customCategories) {
    const categories = customCategories && customCategories.length ? customCategories : DEFAULT_CATEGORIES;
    const rawKey = itemName.trim().toLowerCase();

    // 1. Explicit user item->category override always wins
    if (customOverrides && customOverrides[rawKey]) {
      const exists = categories.some(c => c.id === customOverrides[rawKey]);
      if (exists) return customOverrides[rawKey];
    }

    // 2. Exact catalog match (including price / size differentiators!)
    const fullNorm = normalizeForLookup(rawKey);
    if (EXACT_CATALOG_MAP.has(fullNorm)) {
      return EXACT_CATALOG_MAP.get(fullNorm);
    }

    // 3. Unambiguous price-stripped catalog match
    const noPrice = stripPriceTokens(fullNorm);
    if (NO_PRICE_CATALOG_MAP.has(noPrice)) {
      return NO_PRICE_CATALOG_MAP.get(noPrice);
    }

    // 4. Precision disambiguation rules for items that overlap across categories
    // Single-digit candle number ("0".."9")
    if (/^[0-9]$/.test(rawKey) || /\blilin\b|\bcandles?\b|\bcandels?\b|\bkogen\b/i.test(rawKey)) {
      return 'lilin_jual';
    }

    // Kerupuk tempe bucket -> kerupuk_cookies (NOT bucket!)
    if (/\bkerupuk\b/i.test(rawKey)) return 'kerupuk_cookies';

    // Bucket bunga / bouquet -> bucket
    if (/^bucket\b|\bbunga\s*25k\b|\bbouquet\b|\bbuket\b/i.test(rawKey)) return 'bucket';

    // Perlengkapan Ulang Tahun (before birthday so "Terompet Bdy", "Pisau Bdy", "Topi HBD", "Cake Topper", "Papan Coklat" don't go to food)
    if (/\bpapan\b|\btopi\b|\bterompet\b|\btote\s*bag\b|\bconveti\b|\bconfetti\b|\btopper\b|\bkartu\s+ucapan\b|\bbanner\b|\bbalon\b|\bballon\b|\btirai\b|\bsnow\s+spray\b|\bkorek\s+api\b|\bpiring\s+kertas\b|\bgarpu\b|\bsendok\b|\bpisau\b|\bstiker\b|\bsticker\b|\bsabun\b|\bpompa\s+balon\b|\bparcel\s+piring\b|\bpaket\s*(49|59)/i.test(rawKey)) {
      return 'perlengkapan';
    }

    // Coffee & Minuman (including Air Mineral Amin / Air Amin)
    if (/\bkopi\b|\bair\s*(mineral\s*)?amin\b|\bgrass\s+jelly\b|\bmilksunrise\b/i.test(rawKey)) {
      return 'coffee';
    }

    // Whole Birthday Cakes sized Uk 12/15/20/24 (including Pudding Cake UK 15/20, Cheesecake uk 15, Mouse uk 15, Full Puding UK 15/20)
    if (/\b(uk\.?\s*(12|14|15|16|18|20|22|24)|blueberry\s*15|strawberry\s*15)\b/i.test(rawKey)) {
      return 'birthday';
    }
    if (/\bbdy\b|\bbirthday\b|\bultah\b|\bmini\s+cake\b/i.test(rawKey) && !/\bminicake\s+cream\s+susu\b/i.test(rawKey)) {
      return 'birthday';
    }
    if (/\blondon\s+layer\s+cake\b/i.test(rawKey)) {
      return /45k|45\.000/i.test(rawKey) ? 'dessert' : 'birthday';
    }

    // Dessert Cake / Dessert Box (including shorthand "Dessert Oreo", "Dessert Coklat", "Dessert Talas")
    if (/\bdessert\s*(box|cake|kelapa|coklat|cklt|oreo|moca|mocca|matcha|talas|redvelvet)\b/i.test(rawKey)) {
      return 'dessert_cake';
    }

    // Layer Pancake
    if (/\bpancake\b|\bpancke\b/i.test(rawKey)) return 'layer_pancake';

    // Pudding Cake (slice/cup puddings, matcha melted, hokkaido pannacota, mouse cheese keju)
    if (/\bpuding\b|\bpudding\b|\bpannacota\b|\bmatcha\s+melted\b|\bshortcake\b|\bmouse\s+cheese\s+keju\b/i.test(rawKey)) {
      return 'pudding_cake';
    }

    // Lapis Prunes: 85k -> bolu, 20k/default -> lapis_cake; Lapis Gulung -> bolu
    if (/\blapis\s+gulung\b/i.test(rawKey)) return 'bolu';
    if (/\blapis\s+prunes\b/i.test(rawKey)) {
      return /85k|85\.000/i.test(rawKey) ? 'bolu' : 'lapis_cake';
    }

    // Slice rolls & slice variants in Lapis Cake vs whole Bolu Gulung in Bolu
    if (/\bgulung\b/i.test(rawKey) && /\b(slice|gluten\s+free|pistacio|pistachio)\b/i.test(rawKey)) {
      return 'lapis_cake';
    }
    if (/\b(redvelvet|chocolate)\s+cheesecake\s+slice\b|\bbanana\s+coklat\s+cake\s+slice\b|\bbrowni[es]*\s+kukus\b/i.test(rawKey)) {
      return 'lapis_cake';
    }
    if (/\bjad(o?el|ul)\s+3\s+rasa\b|\bmentega\s+3\s+rasa\b/i.test(rawKey)) {
      return 'lapis_cake';
    }

    // Bolu Ketan Hitam Keju 10k -> dessert; Ketan Hitam -> bolu
    if (/\bketan\s+hitam\s+keju\b/i.test(rawKey)) return 'dessert';

    // Fusion by Chef (cheesecake slices, brownies cheesecake, mousse slices, nastar cake, mocca nougat)
    if (/\bfusion\s+by\s+chef\b|\bpremium\s+slice\b|\bnastar\s+cake\b|\bmocca\s+nougat\b|\bmousse\b|\bcheesecake\b|\bcheese\s+cake\b/i.test(rawKey) && !/\bcastella\b|\bjapanese\b/i.test(rawKey)) {
      return 'fusion_chef';
    }

    // Slice Cake
    if (/\bcake\s+potongan\b|\bslice\s+cake\b|^slice\s+/i.test(rawKey)) {
      return 'slice_cake';
    }

    // Kue Sus / Sus Stroberi / Sus Vanilla -> dessert (not Kue Susu or Legit Susu!)
    if (/\bkue\s+sus\b|(^|\s)sus\s+(coklat|vanilla|stroberi|strawberry)/i.test(rawKey)) {
      return 'dessert';
    }

    // Snack & Cookies vs Kerupuk & Cookies
    if (/\blolipop\s+meses\b/i.test(rawKey)) return 'dessert';
    if (/\bcookies?\s*2025\b|\bsina\s+cake\s+cookies\b|\bmooncake\s+karlina\b|\balmond\s+crispy\b|\bcrystal\s+candy\b/i.test(rawKey)) {
      return 'kerupuk_cookies';
    }
    if (/\bsnack\s+sina\b|\blolipop\b|\blollipop\b|\bpermen\b|\bmarshm[ae]llow\b|\bmarsh\s+mellow\b|\bcoklat\s+mania\b|\bchocojoy\b|\bcho\s+cho\s+joy\b|\bchupa|\bcookie\s*-\s*cookie\b|\bcookies?\s+15k\b|\bcookie\s+(jumbo|mochi)\b/i.test(rawKey)) {
      return 'snack_cookies';
    }

    // 5. Check custom categories (user-added if any)
    const defaultIdSet = new Set(DETECTION_ORDER.concat(['lainnya']));
    for (const cat of categories) {
      if (!defaultIdSet.has(cat.id) && cat.keywords && cat.keywords.length) {
        if (cat.keywords.some(kw => matchesKeyword(rawKey, kw))) {
          return cat.id;
        }
      }
    }

    // 6. Keyword fallback in priority order
    const catMap = new Map(categories.map(c => [c.id, c]));
    for (const catId of DETECTION_ORDER) {
      const cat = catMap.get(catId);
      if (!cat || !cat.keywords) continue;
      if (cat.keywords.some(kw => matchesKeyword(rawKey, kw))) {
        return cat.id;
      }
    }

    return 'lainnya';
  }

  function getCategoryDisplayOrder(categories) {
    return (categories && categories.length ? categories : DEFAULT_CATEGORIES).slice();
  }

  global.RekapCategorizer = {
    DEFAULT_CATEGORIES,
    classifyItem,
    getCategoryDisplayOrder
  };
})(typeof window !== 'undefined' ? window : globalThis);
