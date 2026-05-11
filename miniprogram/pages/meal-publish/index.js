const db = wx.cloud.database();

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj || {}));
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function normalizeShopList(rawShops) {
  const source = Array.isArray(rawShops) ? rawShops : [];

  return source.map((rawShop, shopIndex) => {
    const shopId = String(rawShop.id || rawShop.shopId || rawShop.merchantId || `shop_${shopIndex + 1}`);
    const shopName = rawShop.name || rawShop.shopName || rawShop.merchantName || `店铺${shopIndex + 1}`;
    const shopTagline = rawShop.tagline || rawShop.tip || rawShop.desc || '';
    const products = Array.isArray(rawShop.products)
      ? rawShop.products
      : (Array.isArray(rawShop.goods) ? rawShop.goods : []);

    return {
      id: shopId,
      name: shopName,
      tagline: shopTagline,
      products
    };
  });
}

function normalizeArea(rawArea, areaIndex, docId) {
  return {
    docId: docId || '',
    id: String(rawArea.id || rawArea.areaId || `area_${areaIndex + 1}`),
    name: rawArea.name || rawArea.areaName || `区域${areaIndex + 1}`,
    icon: rawArea.icon || '🍱',
    sort: Number(rawArea.sort || areaIndex + 1),
    shops: normalizeShopList(rawArea.shops || rawArea.merchants)
  };
}

Page({
  data: {
    loadingCatalog: false,
    submitting: false,

    catalogMode: 'areaDocs',
    rootDocId: '',
    areaList: [],
    areaOptions: [],
    shopOptions: [],
    currentAreaText: '请选择区域',
    currentShopText: '请选择商家',
    catalogModeText: '',
    catalogLoadingText: '',
    customShopButtonText: '新建商家',
    areaIndex: 0,
    shopIndex: 0,

    customShopMode: false,
    customShopName: '',

    form: {
      name: '',
      price: '',
      desc: '',
      note: '',
      emoji: '🍱',
      imageUrl: '',
      imageFileID: '',
      imageFileText: '未上传'
    }
  },

  onShow() {
    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    if ((profile.role || 'student') !== 'merchant') {
      wx.showModal({
        title: '无权限访问',
        content: '发布餐品仅对商家用户开放。',
        showCancel: false,
        success: () => wx.navigateBack({ delta: 1 })
      });
      return;
    }

    this.loadCatalog();
  },

  requireLogin() {
    const profile = wx.getStorageSync('campus_user_profile');

    if (!profile || !profile.openid) {
      wx.navigateTo({ url: '/pages/login/index' });
      return null;
    }

    return profile;
  },

  async loadCatalog() {
    this.setData({ loadingCatalog: true });

    try {
      const res = await db.collection('meal_catalog').orderBy('sort', 'asc').get();
      const docs = Array.isArray(res.data) ? res.data : [];

      if (docs.length === 0) {
        this.setData({
          areaList: [],
          areaOptions: [],
          shopOptions: [],
          currentAreaText: '请选择区域',
          currentShopText: '请选择商家',
          catalogModeText: '',
          catalogLoadingText: '已就绪',
          customShopButtonText: this.data.customShopMode ? '取消新建商家' : '新建商家',
          areaIndex: 0,
          shopIndex: 0
        });
        return;
      }

      let catalogMode = 'areaDocs';
      let rootDocId = '';
      let areaList = [];

      if (docs.length === 1 && Array.isArray(docs[0].areas) && !Array.isArray(docs[0].shops)) {
        catalogMode = 'singleDocAreas';
        rootDocId = docs[0]._id;
        areaList = docs[0].areas.map((area, index) => normalizeArea(area, index, rootDocId));
      } else {
        areaList = docs.map((doc, index) => normalizeArea(doc, index, doc._id));
      }

      areaList.sort((a, b) => a.sort - b.sort);

      this.setData({
        catalogMode,
        rootDocId,
        areaList
      });

      this.syncAreaAndShop();
    } catch (error) {
      const errMsg = (error && error.errMsg) || '';
      const tips = errMsg.includes('permission')
        ? '读取商家失败，请先开放 meal_catalog 读取权限'
        : '读取商家失败，请检查 meal_catalog 集合';
      wx.showToast({ title: tips, icon: 'none' });
    } finally {
      this.setData({
        loadingCatalog: false,
        catalogLoadingText: '已就绪'
      });
    }
  },

  syncAreaAndShop() {
    const areaList = this.data.areaList || [];
    const areaOptions = areaList.map((area) => `${area.icon} ${area.name}`);

    if (areaList.length === 0) {
      this.setData({
        areaOptions,
        shopOptions: [],
        areaIndex: 0,
        shopIndex: 0
      });
      return;
    }

    let areaIndex = Number(this.data.areaIndex || 0);
    if (areaIndex < 0 || areaIndex >= areaList.length) {
      areaIndex = 0;
    }

    const currentArea = areaList[areaIndex];
    const shops = Array.isArray(currentArea.shops) ? currentArea.shops : [];
    const shopOptions = shops.map((shop) => shop.name);

    let shopIndex = Number(this.data.shopIndex || 0);
    if (shopOptions.length === 0) {
      shopIndex = 0;
    } else if (shopIndex < 0 || shopIndex >= shopOptions.length) {
      shopIndex = 0;
    }

    this.setData({
      areaOptions,
      shopOptions,
      currentAreaText: areaOptions[areaIndex] || '请选择区域',
      currentShopText: shopOptions[shopIndex] || '请选择商家',
      catalogModeText: this.data.catalogMode === 'singleDocAreas' ? '单文档区域模式' : '区域文档模式',
      catalogLoadingText: this.data.loadingCatalog ? '加载中' : '已就绪',
      customShopButtonText: this.data.customShopMode ? '取消新建商家' : '新建商家',
      areaIndex,
      shopIndex
    });
  },

  onAreaChange(e) {
    this.setData({
      areaIndex: Number(e.detail.value || 0),
      shopIndex: 0
    }, () => this.syncAreaAndShop());
  },

  onShopChange(e) {
    this.setData({
      shopIndex: Number(e.detail.value || 0)
    });
  },

  toggleCustomShopMode() {
    this.setData({
      customShopMode: !this.data.customShopMode,
      customShopButtonText: !this.data.customShopMode ? '取消新建商家' : '新建商家'
    }, () => this.syncAreaAndShop());
  },

  onCustomShopInput(e) {
    this.setData({
      customShopName: e.detail.value || ''
    });
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },

  fillDemo() {
    this.setData({
      form: {
        name: '招牌牛肉饭',
        price: '18.8',
        desc: '牛肉+蔬菜+米饭，现做现发',
        note: '可备注少辣/不要葱',
        emoji: '🍛',
        imageUrl: this.data.form.imageUrl || '',
        imageFileID: this.data.form.imageFileID || '',
        imageFileText: this.data.form.imageFileText || '未上传'
      }
    });
  },

  chooseImage() {
    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFile = res.tempFiles && res.tempFiles[0];
        if (!tempFile || !tempFile.tempFilePath) {
          return;
        }

        wx.showLoading({ title: '上传中' });

        try {
          const extMatch = tempFile.tempFilePath.match(/\.[a-zA-Z0-9]+$/);
          const ext = extMatch ? extMatch[0] : '.jpg';
          const cloudPath = `meal-products/${profile.openid}/${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`;

          const uploadRes = await wx.cloud.uploadFile({
            cloudPath,
            filePath: tempFile.tempFilePath
          });

        this.setData({
          'form.imageUrl': uploadRes.fileID,
          'form.imageFileID': uploadRes.fileID,
          'form.imageFileText': uploadRes.fileID
        });

          wx.showToast({ title: '图片上传成功', icon: 'success' });
        } catch (error) {
          wx.showToast({ title: '图片上传失败', icon: 'none' });
        } finally {
          wx.hideLoading();
        }
      }
    });
  },

  clearImage() {
    this.setData({
      'form.imageUrl': '',
      'form.imageFileID': '',
      'form.imageFileText': '未上传'
    });
  },

  validateForm() {
    const area = this.data.areaList[this.data.areaIndex];

    if (!area) {
      return '请先初始化商家菜单';
    }

    if (this.data.customShopMode) {
      if (!this.data.customShopName.trim()) {
        return '请填写新商家名称';
      }
    } else if (!this.data.shopOptions.length) {
      return '当前区域没有商家，请开启新建商家';
    }

    const { name, price, desc, imageUrl } = this.data.form;

    if (!name.trim()) {
      return '请填写商品名称';
    }

    const priceValue = Number(price);
    if (!priceValue || priceValue <= 0) {
      return '请填写正确的价格';
    }

    if (!desc.trim()) {
      return '请填写商品说明';
    }

    if (!imageUrl) {
      return '请上传商品图片';
    }

    return '';
  },

  buildProduct(profile) {
    const form = this.data.form;
    const price = Number(form.price || 0);

    return {
      id: createId('p'),
      name: form.name.trim(),
      desc: form.desc.trim(),
      note: form.note.trim(),
      price: Number(price.toFixed(2)),
      emoji: (form.emoji || '🍱').trim() || '🍱',
      imageUrl: form.imageUrl,
      createdBy: profile.openid,
      createdByName: profile.name || '匿名同学',
      createdAt: Date.now()
    };
  },

  mergeShopAndProduct(area, product) {
    const shops = cloneDeep(area.shops || []);
    let targetShopIndex = -1;

    if (this.data.customShopMode) {
      const customName = this.data.customShopName.trim();
      targetShopIndex = shops.findIndex((shop) => shop.name === customName);

      if (targetShopIndex < 0) {
        shops.push({
          id: createId('shop'),
          name: customName,
          tagline: '商家新建',
          products: []
        });
        targetShopIndex = shops.length - 1;
      }
    } else {
      targetShopIndex = Number(this.data.shopIndex || 0);
    }

    if (targetShopIndex < 0 || targetShopIndex >= shops.length) {
      throw new Error('shop_not_found');
    }

    const targetShop = shops[targetShopIndex];
    const products = Array.isArray(targetShop.products) ? targetShop.products : [];
    products.unshift(product);
    targetShop.products = products;
    shops[targetShopIndex] = targetShop;

    return {
      shops,
      shopName: targetShop.name
    };
  },

  async submitInAreaDocsMode(area, product) {
    if (!area.docId) {
      throw new Error('area_doc_not_found');
    }

    const mergeRes = this.mergeShopAndProduct(area, product);

    await db.collection('meal_catalog').doc(area.docId).update({
      data: {
        shops: mergeRes.shops,
        updatedAt: db.serverDate()
      }
    });

    return mergeRes.shopName;
  },

  async submitInSingleDocMode(area, product) {
    const rootDocId = this.data.rootDocId;
    if (!rootDocId) {
      throw new Error('root_doc_not_found');
    }

    const rootRes = await db.collection('meal_catalog').doc(rootDocId).get();
    const rootData = rootRes.data || {};
    const rootAreas = Array.isArray(rootData.areas) ? cloneDeep(rootData.areas) : [];

    const areaIndex = rootAreas.findIndex((item) => {
      const itemId = String(item.id || item.areaId || '');
      const itemName = item.name || item.areaName || '';
      return itemId === area.id || itemName === area.name;
    });

    const targetIndex = areaIndex >= 0 ? areaIndex : Number(this.data.areaIndex || 0);
    if (targetIndex < 0 || targetIndex >= rootAreas.length) {
      throw new Error('area_not_found');
    }

    const targetAreaRaw = rootAreas[targetIndex] || {};
    const normalizedArea = normalizeArea(targetAreaRaw, targetIndex, rootDocId);
    const mergeRes = this.mergeShopAndProduct(normalizedArea, product);

    rootAreas[targetIndex] = {
      ...targetAreaRaw,
      id: normalizedArea.id,
      name: normalizedArea.name,
      icon: normalizedArea.icon,
      sort: Number(targetAreaRaw.sort || targetIndex + 1),
      shops: mergeRes.shops
    };

    await db.collection('meal_catalog').doc(rootDocId).update({
      data: {
        areas: rootAreas,
        updatedAt: db.serverDate()
      }
    });

    return mergeRes.shopName;
  },

  resetForm() {
    this.setData({
      customShopMode: false,
      customShopName: '',
      customShopButtonText: '新建商家',
      form: {
        name: '',
        price: '',
        desc: '',
        note: '',
        emoji: '🍱',
        imageUrl: '',
        imageFileID: '',
        imageFileText: '未上传'
      }
    });
  },

  async onSubmit() {
    if (this.data.submitting) {
      return;
    }

    const profile = this.requireLogin();
    if (!profile) {
      return;
    }

    const errorMsg = this.validateForm();
    if (errorMsg) {
      wx.showToast({ title: errorMsg, icon: 'none' });
      return;
    }

    const area = this.data.areaList[this.data.areaIndex];
    if (!area) {
      wx.showToast({ title: '区域信息无效，请刷新', icon: 'none' });
      return;
    }

    const product = this.buildProduct(profile);
    this.setData({ submitting: true });
    wx.showLoading({ title: '发布中' });

    try {
      let shopName = '';

      if (this.data.catalogMode === 'singleDocAreas') {
        shopName = await this.submitInSingleDocMode(area, product);
      } else {
        shopName = await this.submitInAreaDocsMode(area, product);
      }

      wx.hideLoading();
      wx.showModal({
        title: '发布成功',
        content: `商品“${product.name}”已发布到 ${area.name} · ${shopName}`,
        showCancel: false
      });

      this.resetForm();
      await this.loadCatalog();
    } catch (error) {
      wx.hideLoading();
      const errMsg = (error && error.errMsg) || '';
      const tips = errMsg.includes('permission')
        ? '发布失败：请先开放 meal_catalog 写权限'
        : '发布失败，请稍后重试';

      wx.showModal({
        title: '发布失败',
        content: tips,
        showCancel: false
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  goOrderPage() {
    wx.switchTab({ url: '/pages/order/index' });
  }
});
