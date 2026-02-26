const { adminDb, admin } = require('../../config/firebase');
const { sql } = require('../../config/neon');
const { v4: uuidv4 } = require('uuid');

const COLLECTION = 'products';
const IMAGE_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const listProducts = async (req, res, next) => {
  try {
    const { categoryId } = req.query;
    let query = adminDb.collection(COLLECTION);

    if (categoryId) {
      query = query.where('categoryId', '==', categoryId);
    }

    const snapshot = await query.get();
    const products = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.status(200).json({ products });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      categoryId,
      imageUrl,
      stock,
      status,
    } = req.body;

    const payload = {
      name,
      description: description || null,
      price: Number(price),
      categoryId: categoryId || null,
      imageUrl: imageUrl || null,
      stock: stock !== undefined ? Number(stock) : 0,
      status: status || 'ACTIVE',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const docRef = await adminDb.collection(COLLECTION).add(payload);
    const docSnap = await docRef.get();

    return res.status(201).json({ id: docRef.id, product: docSnap.data() });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  const { id } = req.params;
  const updates = {};

  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.description !== undefined) updates.description = req.body.description;
  if (req.body.price !== undefined) updates.price = Number(req.body.price);
  if (req.body.categoryId !== undefined) updates.categoryId = req.body.categoryId;
  if (req.body.imageUrl !== undefined) updates.imageUrl = req.body.imageUrl;
  if (req.body.stock !== undefined) updates.stock = Number(req.body.stock);
  if (req.body.status !== undefined) updates.status = req.body.status;

  if (!Object.keys(updates).length) {
    return res.status(400).json({ message: 'Aucun champ a mettre a jour' });
  }

  try {
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();
    return res.status(200).json({ id, product: updatedSnap.data() });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  const { id } = req.params;

  try {
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    await docRef.delete();
    return res.status(200).json({ message: 'Produit supprime', id });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ecommerce/products/:id/image
 */
const uploadProductImage = async (req, res, next) => {
  try {
    const { id: productId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: 'Image manquante' });
    }

    const docRef = adminDb.collection(COLLECTION).doc(productId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    const extension = IMAGE_MIME[req.file.mimetype];
    if (!extension) {
      return res.status(400).json({ message: 'Format invalide. JPG ou PNG uniquement' });
    }

    console.log('[product-image] upload', productId, req.file.mimetype, req.file.size);

    const imageId = uuidv4();
    const filename = `${imageId}.${extension}`;
    const url = `${req.protocol}://${req.get('host')}/api/ecommerce/products/${productId}/image/${imageId}`;

    await sql`
      INSERT INTO product_images (id, product_id, filename, mimetype, size, url, data)
      VALUES (${imageId}, ${productId}, ${filename}, ${req.file.mimetype}, ${req.file.size}, ${url}, ${req.file.buffer})
    `;

    await docRef.update({ imageUrl: url });

    return res.status(201).json({
      message: 'Image chargee',
      imageId,
      imageUrl: url,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/ecommerce/products/:id/image/:imageId
 */
const getProductImage = async (req, res, next) => {
  try {
    const { id: productId, imageId } = req.params;

    const rows = await sql`
      SELECT mimetype, data
      FROM product_images
      WHERE id = ${imageId} AND product_id = ${productId}
      LIMIT 1
    `;

    if (!rows.length) {
      return res.status(404).json({ message: 'Image introuvable' });
    }

    const { mimetype, data } = rows[0];
    let buffer;

    if (Buffer.isBuffer(data)) {
      buffer = data;
    } else if (data instanceof Uint8Array) {
      buffer = Buffer.from(data);
    } else if (Array.isArray(data)) {
      buffer = Buffer.from(data);
    } else if (typeof data === 'string') {
      buffer = data.startsWith('\\x') ? Buffer.from(data.slice(2), 'hex') : Buffer.from(data, 'base64');
    } else {
      buffer = Buffer.from(data);
    }

    console.log('[product-image] read', productId, imageId, mimetype, buffer.length);
    res.set('Content-Type', mimetype);
    res.set('Content-Length', String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  getProductImage,
};
