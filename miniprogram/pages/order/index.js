const db = wx.cloud.database();

const ORDER_CATALOG = [
  {
    id: 'area_canteen_1',
    name: '一食堂',
    icon: '🍱',
    shops: [
      {
        id: 'shop_c1_chuanwei',
        name: '川味小炒',
        tagline: '现炒现做',
        products: [
          {
            id: 'p_c1_chuanwei_1',
            name: '鱼香肉丝盖饭',
            desc: '米饭+鱼香肉丝+时蔬',
            note: '可备注不要香菜',
            price: 15.8,
            emoji: '🥘',
            imageUrl: 'https://picsum.photos/seed/cw001/300/220'
          },
          {
            id: 'p_c1_chuanwei_2',
            name: '宫保鸡丁盖饭',
            desc: '鸡丁+花生+宫保汁',
            note: '支持少辣/微辣',
            price: 16.8,
            emoji: '🍛',
            imageUrl: 'https://picsum.photos/seed/cw002/300/220'
          }
        ]
      },
      {
        id: 'shop_c1_mian',
        name: '手工面档',
        tagline: '劲道面食',
        products: [
          {
            id: 'p_c1_mian_1',
            name: '红烧牛肉面',
            desc: '牛肉块+青菜+面条',
            note: '可加辣油',
            price: 14.8,
            emoji: '🍜',
            imageUrl: 'https://picsum.photos/seed/cw003/300/220'
          },
          {
            id: 'p_c1_mian_2',
            name: '酸汤肥牛米线',
            desc: '肥牛+酸汤+米线',
            note: '可加蛋',
            price: 17.8,
            emoji: '🍲',
            imageUrl: 'https://picsum.photos/seed/cw004/300/220'
          }
        ]
      }
    ]
  },
  {
    id: 'area_canteen_2',
    name: '二食堂',
    icon: '🍚',
    shops: [
      {
        id: 'shop_c2_shaokao',
        name: '铁板烧烤',
        tagline: '重口下饭',
        products: [
          {
            id: 'p_c2_shaokao_1',
            name: '黑椒鸡排饭',
            desc: '鸡排+黑椒汁+玉米',
            note: '可加黑胡椒',
            price: 18.8,
            emoji: '🍗',
            imageUrl: 'https://picsum.photos/seed/cw005/300/220'
          },
          {
            id: 'p_c2_shaokao_2',
            name: '照烧肥牛饭',
            desc: '肥牛+洋葱+照烧汁',
            note: '商家可调整甜度',
            price: 19.8,
            emoji: '🥩',
            imageUrl: 'https://picsum.photos/seed/cw006/300/220'
          }
        ]
      },
      {
        id: 'shop_c2_soup',
        name: '滋补汤饭',
        tagline: '暖胃清淡',
        products: [
          {
            id: 'p_c2_soup_1',
            name: '番茄牛腩饭',
            desc: '牛腩+番茄+香米',
            note: '可加汤汁',
            price: 18.0,
            emoji: '🍅',
            imageUrl: 'https://picsum.photos/seed/cw007/300/220'
          },
          {
            id: 'p_c2_soup_2',
            name: '菌菇鸡汤面',
            desc: '菌菇+鸡汤+拉面',
            note: '适合清淡口味',
            price: 15.8,
            emoji: '🍜',
            imageUrl: 'https://picsum.photos/seed/cw008/300/220'
          }
        ]
      }
    ]
  },
  {
    id: 'area_canteen_3',
    name: '三食堂',
    icon: '🥗',
    shops: [
      {
        id: 'shop_c3_light',
        name: '轻食沙拉',
        tagline: '低脂健康',
        products: [
          {
            id: 'p_c3_light_1',
            name: '鸡胸能量碗',
            desc: '鸡胸+牛油果+时蔬',
            note: '酱汁可分装',
            price: 22.0,
            emoji: '🥙',
            imageUrl: 'https://picsum.photos/seed/cw009/300/220'
          },
          {
            id: 'p_c3_light_2',
            name: '金枪鱼沙拉',
            desc: '金枪鱼+玉米+生菜',
            note: '可换油醋汁',
            price: 20.8,
            emoji: '🥗',
            imageUrl: 'https://picsum.photos/seed/cw010/300/220'
          }
        ]
      },
      {
        id: 'shop_c3_japan',
        name: '日式简餐',
        tagline: '丼饭系列',
        products: [
          {
            id: 'p_c3_japan_1',
            name: '照烧鸡腿丼',
            desc: '鸡腿+洋葱+温泉蛋',
            note: '可加海苔碎',
            price: 21.8,
            emoji: '🍱',
            imageUrl: 'https://picsum.photos/seed/cw011/300/220'
          },
          {
            id: 'p_c3_japan_2',
            name: '牛肉寿喜烧饭',
            desc: '牛肉片+豆腐+蔬菜',
            note: '汤汁偏甜',
            price: 23.8,
            emoji: '🍲',
            imageUrl: 'https://picsum.photos/seed/cw012/300/220'
          }
        ]
      }
    ]
  },
  {
    id: 'area_east',
    name: '东区食堂',
    icon: '🍛',
    shops: [
      {
        id: 'shop_east_noodle',
        name: '兰州拉面',
        tagline: '现拉现煮',
        products: [
          {
            id: 'p_east_noodle_1',
            name: '经典牛肉拉面',
            desc: '牛肉片+萝卜+香菜',
            note: '面条粗细可选',
            price: 13.8,
            emoji: '🍜',
            imageUrl: 'https://picsum.photos/seed/cw013/300/220'
          },
          {
            id: 'p_east_noodle_2',
            name: '番茄鸡蛋拉面',
            desc: '番茄汤底+鸡蛋',
            note: '可加一份面',
            price: 11.8,
            emoji: '🍅',
            imageUrl: 'https://picsum.photos/seed/cw014/300/220'
          }
        ]
      },
      {
        id: 'shop_east_rice',
        name: '家常快餐',
        tagline: '荤素搭配',
        products: [
          {
            id: 'p_east_rice_1',
            name: '梅菜扣肉饭',
            desc: '扣肉+梅菜+青菜',
            note: '可加卤蛋',
            price: 17.0,
            emoji: '🍖',
            imageUrl: 'https://picsum.photos/seed/cw015/300/220'
          },
          {
            id: 'p_east_rice_2',
            name: '香菇滑鸡饭',
            desc: '鸡肉+香菇+米饭',
            note: '商家支持少油',
            price: 16.5,
            emoji: '🍗',
            imageUrl: 'https://picsum.photos/seed/cw016/300/220'
          }
        ]
      }
    ]
  },
  {
    id: 'area_north_street',
    name: '北商业街',
    icon: '🧋',
    shops: [
      {
        id: 'shop_north_burger',
        name: '嗨堡轻食',
        tagline: '汉堡小吃',
        products: [
          {
            id: 'p_north_burger_1',
            name: '双层牛肉堡',
            desc: '双层牛肉+芝士+生菜',
            note: '可去洋葱',
            price: 24.0,
            emoji: '🍔',
            imageUrl: 'https://picsum.photos/seed/cw017/300/220'
          },
          {
            id: 'p_north_burger_2',
            name: '鸡块薯条套餐',
            desc: '鸡块+薯条+可乐',
            note: '饮料可替换',
            price: 22.5,
            emoji: '🍟',
            imageUrl: 'https://picsum.photos/seed/cw018/300/220'
          }
        ]
      },
      {
        id: 'shop_north_tea',
        name: '一口奶茶',
        tagline: '冷热饮品',
        products: [
          {
            id: 'p_north_tea_1',
            name: '杨枝甘露',
            desc: '芒果+西柚+西米',
            note: '糖度冰量可选',
            price: 14.0,
            emoji: '🥭',
            imageUrl: 'https://picsum.photos/seed/cw019/300/220'
          },
          {
            id: 'p_north_tea_2',
            name: '黑糖珍珠奶茶',
            desc: '鲜奶+黑糖珍珠',
            note: '可选无糖',
            price: 13.0,
            emoji: '🧋',
            imageUrl: 'https://picsum.photos/seed/cw020/300/220'
          }
        ]
      }
    ]
  },
  {
    id: 'area_south_street',
    name: '南商业街',
    icon: '🍢',
    shops: [
      {
        id: 'shop_south_snack',
        name: '深夜小吃',
        tagline: '夜宵专场',
        products: [
          {
            id: 'p_south_snack_1',
            name: '烤冷面',
            desc: '鸡蛋+培根+冷面',
            note: '酱料可选甜辣',
            price: 10.8,
            emoji: '🍢',
            imageUrl: 'https://picsum.photos/seed/cw021/300/220'
          },
          {
            id: 'p_south_snack_2',
            name: '章鱼小丸子',
            desc: '6颗装+海苔木鱼花',
            note: '可加沙拉酱',
            price: 12.8,
            emoji: '🐙',
            imageUrl: 'https://picsum.photos/seed/cw022/300/220'
          }
        ]
      },
      {
        id: 'shop_south_pizza',
        name: '披萨意面',
        tagline: '西式简餐',
        products: [
          {
            id: 'p_south_pizza_1',
            name: '香肠芝士披萨',
            desc: '6寸个人装',
            note: '可加双倍芝士',
            price: 26.0,
            emoji: '🍕',
            imageUrl: 'https://picsum.photos/seed/cw023/300/220'
          },
          {
            id: 'p_south_pizza_2',
            name: '番茄肉酱意面',
            desc: '番茄肉酱+意面',
            note: '可加培根',
            price: 19.8,
            emoji: '🍝',
            imageUrl: 'https://picsum.photos/seed/cw024/300/220'
          }
        ]
      }
    ]
  }
];

function formatPrice(value) {
  return Number(value || 0).toFixed(2);
}

function normalizeCatalog(rawAreas) {
  if (!Array.isArray(rawAreas)) {
    return [];
  }

  return rawAreas
    .map((rawArea, areaIndex) => {
      const areaId = String(rawArea.id || rawArea.areaId || `area_${areaIndex + 1}`);
      const areaName = rawArea.name || rawArea.areaName || `区域${areaIndex + 1}`;
      const areaIcon = rawArea.icon || '🍱';

      const shopSource = Array.isArray(rawArea.shops)
        ? rawArea.shops
        : (Array.isArray(rawArea.merchants) ? rawArea.merchants : []);

      const shops = shopSource
        .map((rawShop, shopIndex) => {
          const shopId = String(rawShop.id || rawShop.shopId || rawShop.merchantId || `${areaId}_shop_${shopIndex + 1}`);
          const shopName = rawShop.name || rawShop.shopName || rawShop.merchantName || `店铺${shopIndex + 1}`;
          const shopTagline = rawShop.tagline || rawShop.tip || rawShop.desc || '';

          const productSource = Array.isArray(rawShop.products)
            ? rawShop.products
            : (Array.isArray(rawShop.goods) ? rawShop.goods : []);

          const products = productSource
            .map((rawProduct, productIndex) => {
              const productId = String(
                rawProduct.id || rawProduct.productId || rawProduct.goodsId || `${shopId}_product_${productIndex + 1}`
              );

              return {
                id: productId,
                name: rawProduct.name || rawProduct.productName || rawProduct.goodsName || `商品${productIndex + 1}`,
                desc: rawProduct.desc || rawProduct.description || '',
                note: rawProduct.note || rawProduct.remark || '',
                price: Number(rawProduct.price || 0),
                emoji: rawProduct.emoji || '🍱',
                imageUrl: rawProduct.imageUrl || rawProduct.cover || rawProduct.image || '',
                createdBy: rawProduct.createdBy || rawProduct.createdByOpenid || rawProduct.ownerOpenid || '',
                createdByName: rawProduct.createdByName || rawProduct.ownerName || ''
              };
            })
            .filter((product) => Boolean(product.name));

          return {
            id: shopId,
            name: shopName,
            tagline: shopTagline,
            products
          };
        })
        .filter((shop) => Array.isArray(shop.products) && shop.products.length > 0);

      return {
        id: areaId,
        name: areaName,
        icon: areaIcon,
        sort: Number(rawArea.sort || areaIndex + 1),
        shops
      };
    })
    .filter((area) => Array.isArray(area.shops) && area.shops.length > 0)
    .sort((a, b) => a.sort - b.sort);
}

Page({
  data: {
    areaTabs: [],
    shopTabs: [],
    productList: [],
    catalogSourceText: '加载中',
    cloudHint: '正在读取云端菜单...',
    loadingCatalog: false,

    activeAreaId: '',
    activeAreaName: '',
    activeShopId: '',
    activeShopName: '',
    activeShopTitle: '当前商家',

    cartMap: {},
    cartCount: 0,
    cartTotal: 0,
    cartTotalText: '0.00',

    imageErrorMap: {}
  },

  onLoad() {
    this.localCatalog = normalizeCatalog(ORDER_CATALOG);
    this.catalog = [];
    this.initCatalog();
  },

  onShow() {
    this.requireLogin();
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  async initCatalog() {
    this.setData({
      loadingCatalog: true,
      catalogSourceText: '加载中',
      cloudHint: '正在读取云端菜单...'
    });

    const loaded = await this.loadCatalogFromCloud();

    if (!loaded) {
      this.useLocalCatalog('未读取到云端菜单，已使用本地示例数据。');
    }

    this.setData({ loadingCatalog: false });
  },

  async loadCatalogFromCloud(showFailToast = false) {
    try {
      const res = await db.collection('meal_catalog').get();
      const docs = Array.isArray(res.data) ? res.data : [];

      let rawAreas = docs;
      if (docs.length === 1 && Array.isArray(docs[0].areas)) {
        rawAreas = docs[0].areas;
      }

      const cloudCatalog = normalizeCatalog(rawAreas);

      if (cloudCatalog.length === 0) {
        if (showFailToast) {
          wx.showToast({ title: '云端暂无菜单数据', icon: 'none' });
        }
        return false;
      }

      this.catalog = cloudCatalog;
      this.bootstrapPage();
      this.setData({
        catalogSourceText: '云数据库',
        cloudHint: '可在 meal_catalog 集合修改菜单，页面会读取最新数据。'
      });

      return true;
    } catch (error) {
      if (showFailToast) {
        const errMsg = (error && error.errMsg) || '';
        const tips = errMsg.includes('permission')
          ? '读取云菜单失败：请先放开 meal_catalog 读权限'
          : '读取云菜单失败，请检查集合 meal_catalog';
        wx.showToast({ title: tips, icon: 'none' });
      }
      return false;
    }
  },

  useLocalCatalog(tips = '') {
    this.catalog = Array.isArray(this.localCatalog) ? this.localCatalog : [];
    this.bootstrapPage();

    this.setData({
      catalogSourceText: '本地示例',
      cloudHint: '可点击“一键初始化云端菜单”，把示例数据写入云数据库。'
    });

    if (tips) {
      wx.showToast({ title: tips, icon: 'none' });
    }
  },

  async reloadCatalog() {
    this.setData({
      loadingCatalog: true,
      cloudHint: '正在刷新云端菜单...'
    });

    const loaded = await this.loadCatalogFromCloud(true);
    if (!loaded) {
      this.useLocalCatalog();
    }

    this.setData({ loadingCatalog: false });
  },

  async initCloudCatalog() {
    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    wx.showLoading({ title: '初始化中' });

    try {
      const col = db.collection('meal_catalog');
      const countRes = await col.count();

      if (countRes.total > 0) {
        wx.hideLoading();
        wx.showModal({
          title: '已有云端菜单',
          content: `meal_catalog 集合已有 ${countRes.total} 条数据。为避免覆盖，本次未重写。若要重置，请先在云开发控制台清空该集合。`,
          showCancel: false
        });
        return;
      }

      const seed = Array.isArray(this.localCatalog) ? this.localCatalog : [];

      for (let i = 0; i < seed.length; i += 1) {
        const area = seed[i];
        await col.add({
          data: {
            id: area.id,
            name: area.name,
            icon: area.icon,
            sort: i + 1,
            shops: area.shops
          }
        });
      }

      wx.hideLoading();
      wx.showToast({ title: '云端菜单已初始化', icon: 'success' });
      await this.reloadCatalog();
    } catch (error) {
      wx.hideLoading();
      const errMsg = (error && error.errMsg) || '';
      const tips = errMsg.includes('permission')
        ? '初始化失败：请先放开 meal_catalog 写权限'
        : '初始化失败，请先在云开发创建 meal_catalog 集合';
      wx.showModal({
        title: '初始化失败',
        content: tips,
        showCancel: false
      });
    }
  },

  bootstrapPage() {
    if (!Array.isArray(this.catalog) || this.catalog.length === 0) {
      this.setData({
        areaTabs: [],
        shopTabs: [],
        productList: []
      });
      return;
    }

    const firstArea = this.catalog[0];
    const firstShop = Array.isArray(firstArea.shops) ? firstArea.shops[0] : null;

    this.setData(
      {
        activeAreaId: firstArea.id,
        activeShopId: firstShop ? firstShop.id : ''
      },
      () => this.refreshView()
    );
  },

  getAreaById(areaId) {
    return this.catalog.find((item) => item.id === areaId) || null;
  },

  getShopById(area, shopId) {
    if (!area || !Array.isArray(area.shops)) {
      return null;
    }

    return area.shops.find((item) => item.id === shopId) || null;
  },

  calcCartStats(cartMap) {
    const values = Object.values(cartMap || {});

    return values.reduce(
      (acc, item) => {
        const qty = Number(item.qty || 0);
        const amount = Number(item.amount || 0);

        return {
          count: acc.count + qty,
          total: Number((acc.total + amount).toFixed(2))
        };
      },
      { count: 0, total: 0 }
    );
  },

  refreshView() {
    if (!Array.isArray(this.catalog) || this.catalog.length === 0) {
      return;
    }

    const fallbackArea = this.catalog[0];
    const area = this.getAreaById(this.data.activeAreaId) || fallbackArea;

    let activeShopId = this.data.activeShopId;
    const hasActiveShop = Array.isArray(area.shops) && area.shops.some((item) => item.id === activeShopId);

    if (!hasActiveShop) {
      activeShopId = Array.isArray(area.shops) && area.shops.length > 0 ? area.shops[0].id : '';
    }

    const shop = this.getShopById(area, activeShopId);
    const cartMap = this.data.cartMap || {};
    const imageErrorMap = this.data.imageErrorMap || {};

    const areaTabs = this.catalog.map((item) => ({
      id: item.id,
      name: item.name,
      icon: item.icon,
      className: item.id === area.id ? 'area-chip active' : 'area-chip'
    }));

    const shopTabs = (area.shops || []).map((item) => ({
      id: item.id,
      name: item.name,
      tagline: item.tagline,
      className: item.id === activeShopId ? 'shop-chip active' : 'shop-chip'
    }));

    const productList = (shop && shop.products ? shop.products : []).map((item) => {
      const cartQty = cartMap[item.id] ? Number(cartMap[item.id].qty || 0) : 0;
      const imageBroken = Boolean(imageErrorMap[item.id]);

      return {
        ...item,
        priceText: formatPrice(item.price),
        cartQty,
        hasNote: Boolean(item.note),
        showImage: Boolean(item.imageUrl) && !imageBroken,
        minusClass: cartQty > 0 ? 'step-btn minus' : 'step-btn minus disabled'
      };
    });

    const cartStats = this.calcCartStats(cartMap);

    this.setData({
      activeAreaId: area.id,
      activeAreaName: area.name,
      activeShopId,
      activeShopName: shop ? shop.name : '',
      activeShopTitle: shop ? shop.name : '当前商家',
      areaTabs,
      shopTabs,
      productList,
      cartCount: cartStats.count,
      cartTotal: cartStats.total,
      cartTotalText: formatPrice(cartStats.total)
    });
  },

  switchArea(e) {
    const { id } = e.currentTarget.dataset;

    if (!id || id === this.data.activeAreaId) {
      return;
    }

    const area = this.getAreaById(id);
    if (!area) {
      return;
    }

    const nextShopId = Array.isArray(area.shops) && area.shops.length > 0 ? area.shops[0].id : '';

    this.setData(
      {
        activeAreaId: id,
        activeShopId: nextShopId
      },
      () => this.refreshView()
    );
  },

  switchShop(e) {
    const { id } = e.currentTarget.dataset;

    if (!id || id === this.data.activeShopId) {
      return;
    }

    this.setData(
      {
        activeShopId: id
      },
      () => this.refreshView()
    );
  },

  getCurrentAreaAndShop() {
    const area = this.getAreaById(this.data.activeAreaId);
    const shop = this.getShopById(area, this.data.activeShopId);

    return { area, shop };
  },

  getCurrentProductById(productId) {
    const { area, shop } = this.getCurrentAreaAndShop();

    if (!area || !shop || !Array.isArray(shop.products)) {
      return { area: null, shop: null, product: null };
    }

    const product = shop.products.find((item) => item.id === productId) || null;

    return { area, shop, product };
  },

  onTapPlus(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) {
      return;
    }

    const { area, shop, product } = this.getCurrentProductById(id);
    if (!area || !shop || !product) {
      return;
    }

    const cartMap = { ...(this.data.cartMap || {}) };
    const cached = cartMap[id] || {
      productId: product.id,
      name: product.name,
      desc: product.desc,
      note: product.note || '',
      price: Number(product.price || 0),
      qty: 0,
      amount: 0,
      emoji: product.emoji || '🍱',
      imageUrl: product.imageUrl || '',
      merchantId: shop.id,
      merchantName: shop.name,
      merchantOwnerOpenid: product.createdBy || '',
      merchantOwnerName: product.createdByName || '',
      areaId: area.id,
      areaName: area.name,
      canteenId: area.id,
      canteenName: area.name
    };

    cached.qty = Number(cached.qty || 0) + 1;
    cached.amount = Number((Number(cached.price || 0) * cached.qty).toFixed(2));
    cartMap[id] = cached;

    this.setData({ cartMap }, () => this.refreshView());
  },

  onTapMinus(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) {
      return;
    }

    const cartMap = { ...(this.data.cartMap || {}) };
    const cached = cartMap[id];

    if (!cached || Number(cached.qty || 0) <= 0) {
      return;
    }

    cached.qty = Number(cached.qty || 0) - 1;

    if (cached.qty <= 0) {
      delete cartMap[id];
    } else {
      cached.amount = Number((Number(cached.price || 0) * cached.qty).toFixed(2));
      cartMap[id] = cached;
    }

    this.setData({ cartMap }, () => this.refreshView());
  },

  onImageError(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) {
      return;
    }

    const imageErrorMap = this.data.imageErrorMap || {};
    if (imageErrorMap[id]) {
      return;
    }

    this.setData(
      {
        imageErrorMap: {
          ...imageErrorMap,
          [id]: true
        }
      },
      () => this.refreshView()
    );
  },

  goCheckout() {
    const items = Object.values(this.data.cartMap || {}).map((item) => {
      const qty = Number(item.qty || 0);
      const price = Number(item.price || 0);
      const amount = Number((qty * price).toFixed(2));

      return {
        ...item,
        qty,
        price,
        amount
      };
    });

    if (items.length === 0) {
      wx.showToast({
        title: '请先添加商品',
        icon: 'none'
      });
      return;
    }

    const subtotal = Number(items.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));

    wx.setStorageSync('meal_checkout_payload', {
      items,
      cartCount: this.data.cartCount,
      subtotal
    });

    wx.navigateTo({
      url: '/pages/order-confirm/index'
    });
  }
});
