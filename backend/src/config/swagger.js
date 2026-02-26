const swaggerUi = require('swagger-ui-express');

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'BMI – API Gestion Équipements Industriels',
    version: '1.0.0',
    description: 'API REST sécurisée pour la gestion des équipements industriels et le module e-commerce (KUKA, FANUC, SCHULER, Siemens)',
  },
  servers: [
    {
      url: `http://localhost:${process.env.PORT || 3000}`,
      description: 'Serveur de développement',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token Firebase ID obtenu après connexion',
      },
    },
    schemas: {
      RegisterBody: {
        type: 'object',
        required: ['nom', 'prenoms', 'email', 'sexe', 'role', 'password', 'passwordConfirm', 'telephone'],
        properties: {
          nom:             { type: 'string', example: 'AZON' },
          prenoms:         { type: 'string', example: 'Joanès Yélian' },
          email:           { type: 'string', example: 'joanesazon@example.com' },
          sexe:            { type: 'string', enum: ['M', 'F'], example: 'M' },
          role:            { type: 'string', enum: ['TECHNICIEN', 'GESTIONNAIRE', 'ADMIN', 'CLIENT'], example: 'TECHNICIEN' },
          password:        { type: 'string', example: 'MotDePasse123!' },
          passwordConfirm: { type: 'string', example: 'MotDePasse123!' },
          telephone:       { type: 'string', example: '+22991000000' },
        },
      },
      LoginBody: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email:    { type: 'string', example: 'joanesazon@example.com' },
          password: { type: 'string', example: 'MotDePasse123!' },
        },
      },
      UpdateProfileBody: {
        type: 'object',
        properties: {
          nom:       { type: 'string', example: 'AZON' },
          prenoms:   { type: 'string', example: 'Joanès Yélian' },
          sexe:      { type: 'string', enum: ['M', 'F'], example: 'M' },
          telephone: { type: 'string', example: '+22991000000' },
          adresse:   { type: 'string', example: 'Cotonou, Bénin' },
        },
      },
      Equipment: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Presse hydraulique' },
          type: { type: 'string', example: 'PRESSE' },
          manufacturer: { type: 'string', example: 'SCHULER' },
          serialNumber: { type: 'string', example: 'SCH-2024-0091' },
          installationDate: { type: 'string', format: 'date-time', example: '2024-09-12T08:30:00.000Z' },
          status: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'], example: 'ACTIVE' },
          imageUrl: { type: 'string', example: 'https://cdn.example.com/equipments/uuid.jpg' },
          createdBy: { type: 'string', example: 'uid_123' },
          createdAt: { type: 'string', format: 'date-time', example: '2026-02-19T10:15:00.000Z' },
        },
      },
      EquipmentCreateBody: {
        type: 'object',
        required: ['name', 'type', 'manufacturer', 'serialNumber', 'installationDate'],
        properties: {
          name: { type: 'string', example: 'Presse hydraulique' },
          type: { type: 'string', example: 'PRESSE' },
          manufacturer: { type: 'string', example: 'SCHULER' },
          serialNumber: { type: 'string', example: 'SCH-2024-0091' },
          installationDate: { type: 'string', format: 'date-time', example: '2024-09-12T08:30:00.000Z' },
          status: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'], example: 'ACTIVE' },
          imageUrl: { type: 'string', example: 'https://cdn.example.com/equipments/uuid.jpg' },
        },
      },
      EquipmentUpdateBody: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Presse hydraulique' },
          type: { type: 'string', example: 'PRESSE' },
          manufacturer: { type: 'string', example: 'SCHULER' },
          serialNumber: { type: 'string', example: 'SCH-2024-0091' },
          installationDate: { type: 'string', format: 'date-time', example: '2024-09-12T08:30:00.000Z' },
          status: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'], example: 'MAINTENANCE' },
          imageUrl: { type: 'string', example: 'https://cdn.example.com/equipments/uuid.jpg' },
        },
      },
      Maintenance: {
        type: 'object',
        properties: {
          equipmentId: { type: 'string', example: 'equipment_123' },
          technicianId: { type: 'string', example: 'uid_tech_001' },
          type: { type: 'string', enum: ['PREVENTIVE', 'CORRECTIVE'], example: 'PREVENTIVE' },
          description: { type: 'string', example: 'Changement de filtre' },
          date: { type: 'string', format: 'date-time', example: '2026-03-01T08:00:00.000Z' },
          nextMaintenanceDate: { type: 'string', format: 'date-time', example: '2026-06-01T08:00:00.000Z' },
        },
      },
      MaintenanceCreateBody: {
        type: 'object',
        required: ['equipmentId', 'type', 'description', 'date', 'nextMaintenanceDate'],
        properties: {
          equipmentId: { type: 'string', example: 'equipment_123' },
          type: { type: 'string', enum: ['PREVENTIVE', 'CORRECTIVE'], example: 'PREVENTIVE' },
          description: { type: 'string', example: 'Changement de filtre' },
          date: { type: 'string', format: 'date-time', example: '2026-03-01T08:00:00.000Z' },
          nextMaintenanceDate: { type: 'string', format: 'date-time', example: '2026-06-01T08:00:00.000Z' },
        },
      },
      MaintenanceUpdateBody: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['PREVENTIVE', 'CORRECTIVE'], example: 'CORRECTIVE' },
          description: { type: 'string', example: 'Remplacement courroie' },
          date: { type: 'string', format: 'date-time', example: '2026-03-02T08:00:00.000Z' },
          nextMaintenanceDate: { type: 'string', format: 'date-time', example: '2026-06-02T08:00:00.000Z' },
        },
      },
      Breakdown: {
        type: 'object',
        properties: {
          equipmentId: { type: 'string', example: 'equipment_123' },
          reportedBy: { type: 'string', example: 'uid_tech_001' },
          description: { type: 'string', example: 'Arret brutal du moteur' },
          severity: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'HIGH' },
          status: { type: 'string', enum: ['OPEN', 'RESOLVED'], example: 'OPEN' },
          reportedAt: { type: 'string', format: 'date-time', example: '2026-02-19T12:00:00.000Z' },
          resolvedAt: { type: 'string', format: 'date-time', example: '2026-02-20T09:00:00.000Z' },
        },
      },
      BreakdownCreateBody: {
        type: 'object',
        required: ['equipmentId', 'description', 'severity'],
        properties: {
          equipmentId: { type: 'string', example: 'equipment_123' },
          description: { type: 'string', example: 'Arret brutal du moteur' },
          severity: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'], example: 'HIGH' },
        },
      },
      ShopCategory: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Pieces detachees' },
          description: { type: 'string', example: 'Filtres, courroies, valves' },
          createdAt: { type: 'string', format: 'date-time', example: '2026-02-25T10:00:00.000Z' },
        },
      },
      ShopCategoryCreateBody: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Pieces detachees' },
          description: { type: 'string', example: 'Filtres, courroies, valves' },
        },
      },
      ShopCategoryUpdateBody: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Consommables' },
          description: { type: 'string', example: 'Lubrifiants et consommables' },
        },
      },
      ShopProduct: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Filtre hydraulique' },
          description: { type: 'string', example: 'Filtre haute pression' },
          price: { type: 'number', example: 35000 },
          categoryId: { type: 'string', example: 'category_123' },
          imageUrl: { type: 'string', example: 'http://localhost:3000/api/ecommerce/products/xyz/image/abc' },
          stock: { type: 'number', example: 12 },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'], example: 'ACTIVE' },
          createdAt: { type: 'string', format: 'date-time', example: '2026-02-25T10:00:00.000Z' },
        },
      },
      ShopProductCreateBody: {
        type: 'object',
        required: ['name', 'price'],
        properties: {
          name: { type: 'string', example: 'Filtre hydraulique' },
          description: { type: 'string', example: 'Filtre haute pression' },
          price: { type: 'number', example: 35000 },
          categoryId: { type: 'string', example: 'category_123' },
          imageUrl: { type: 'string', example: 'http://localhost:3000/api/ecommerce/products/xyz/image/abc' },
          stock: { type: 'number', example: 12 },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'], example: 'ACTIVE' },
        },
      },
      ShopProductUpdateBody: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Filtre hydraulique' },
          description: { type: 'string', example: 'Filtre haute pression' },
          price: { type: 'number', example: 35000 },
          categoryId: { type: 'string', example: 'category_123' },
          imageUrl: { type: 'string', example: 'http://localhost:3000/api/ecommerce/products/xyz/image/abc' },
          stock: { type: 'number', example: 12 },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'], example: 'ACTIVE' },
        },
      },
      ShopCartItem: {
        type: 'object',
        properties: {
          productId: { type: 'string', example: 'product_123' },
          quantity: { type: 'number', example: 2 },
        },
      },
      ShopCart: {
        type: 'object',
        properties: {
          uid: { type: 'string', example: 'uid_123' },
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/ShopCartItem' },
          },
          updatedAt: { type: 'string', format: 'date-time', example: '2026-02-25T11:00:00.000Z' },
        },
      },
      ShopCartUpdateBody: {
        type: 'object',
        required: ['items'],
        properties: {
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/ShopCartItem' },
          },
        },
      },
      ShopOrderItem: {
        type: 'object',
        properties: {
          productId: { type: 'string', example: 'product_123' },
          quantity: { type: 'number', example: 2 },
          price: { type: 'number', example: 35000 },
        },
      },
      ShopOrder: {
        type: 'object',
        properties: {
          uid: { type: 'string', example: 'uid_123' },
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/ShopOrderItem' },
          },
          total: { type: 'number', example: 70000 },
          shippingAddress: { type: 'string', example: 'Cotonou, Benin' },
          status: { type: 'string', enum: ['PENDING', 'PAID', 'CANCELLED'], example: 'PENDING' },
          paymentMethod: { type: 'string', enum: ['CARD', 'MOBILE_MONEY', 'TRANSFER', 'CASH'], example: 'MOBILE_MONEY' },
          createdAt: { type: 'string', format: 'date-time', example: '2026-02-25T12:00:00.000Z' },
          paidAt: { type: 'string', format: 'date-time', example: '2026-02-25T12:05:00.000Z' },
        },
      },
      ShopOrderCreateBody: {
        type: 'object',
        required: ['items', 'total', 'shippingAddress'],
        properties: {
          items: {
            type: 'array',
            items: { $ref: '#/components/schemas/ShopCartItem' },
          },
          total: { type: 'number', example: 70000 },
          shippingAddress: { type: 'string', example: 'Cotonou, Benin' },
        },
      },
      ShopOrderPayBody: {
        type: 'object',
        required: ['paymentMethod'],
        properties: {
          paymentMethod: { type: 'string', enum: ['CARD', 'MOBILE_MONEY', 'TRANSFER', 'CASH'] },
        },
      },
    },
  },
  security: [{ BearerAuth: [] }],
  paths: {
    // ── AUTH ────────────────────────────────────────────────
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Inscription utilisateur',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterBody' } } },
        },
        responses: {
          201: { description: 'Compte créé avec succès' },
          400: { description: 'Données invalides ou mots de passe non conformes' },
          409: { description: 'Email déjà utilisé' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion utilisateur',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginBody' } } },
        },
        responses: {
          200: { description: 'Connexion réussie, retourne le token Firebase' },
          401: { description: 'Identifiants incorrects' },
          403: { description: 'Compte désactivé' },
        },
      },
    },
    // ── USERS ───────────────────────────────────────────────
    '/api/users/profile': {
      get: {
        tags: ['Users'],
        summary: 'Récupérer le profil de l\'utilisateur connecté',
        responses: {
          200: { description: 'Profil utilisateur' },
          401: { description: 'Non authentifié' },
          404: { description: 'Profil introuvable' },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Mettre à jour le profil de l\'utilisateur connecté',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateProfileBody' } } },
        },
        responses: {
          200: { description: 'Profil mis à jour' },
          400: { description: 'Données invalides' },
          401: { description: 'Non authentifié' },
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Supprimer son propre compte',
        responses: {
          200: { description: 'Compte supprimé avec succès' },
          401: { description: 'Non authentifié' },
        },
      },
    },
    '/api/users/technicians': {
      get: {
        tags: ['Users'],
        summary: 'Lister tous les techniciens (GESTIONNAIRE, ADMIN)',
        responses: {
          200: { description: 'Liste des techniciens' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    // ── ADMIN ───────────────────────────────────────────────
    '/api/admin/users/{uid}/role': {
      patch: {
        tags: ['Admin'],
        summary: 'Changer le rôle d\'un utilisateur',
        parameters: [
          { name: 'uid', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['role'],
                properties: {
                  role: { type: 'string', enum: ['TECHNICIEN', 'GESTIONNAIRE', 'ADMIN', 'CLIENT'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Rôle mis à jour' },
          400: { description: 'Rôle invalide' },
          403: { description: 'Accès refusé (ADMIN uniquement)' },
          404: { description: 'Utilisateur introuvable' },
        },
      },
    },
    '/api/admin/users/{uid}/status': {
      patch: {
        tags: ['Admin'],
        summary: 'Activer ou désactiver un compte utilisateur',
        parameters: [
          { name: 'uid', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Statut du compte mis à jour' },
          403: { description: 'Accès refusé (ADMIN uniquement)' },
          404: { description: 'Utilisateur introuvable' },
        },
      },
    },
    '/api/admin/users/{uid}': {
      delete: {
        tags: ['Admin'],
        summary: 'Supprimer un compte utilisateur',
        parameters: [
          { name: 'uid', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Utilisateur supprimé' },
          403: { description: 'Accès refusé (ADMIN uniquement)' },
          404: { description: 'Utilisateur introuvable' },
        },
      },
    },
    // ── EQUIPMENTS ───────────────────────────────────────
    '/api/equipments': {
      post: {
        tags: ['Equipments'],
        summary: 'Creer un equipement (GESTIONNAIRE uniquement)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/EquipmentCreateBody' } } },
        },
        responses: {
          201: { description: 'Equipement cree' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      get: {
        tags: ['Equipments'],
        summary: 'Lister les equipements (tous roles)',
        parameters: [
          { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'BREAKDOWN'] } },
          { name: 'manufacturer', in: 'query', required: false, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Liste des equipements' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/equipments/{id}': {
      get: {
        tags: ['Equipments'],
        summary: 'Obtenir un equipement par id',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Equipement trouve' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Equipement introuvable' },
        },
      },
      put: {
        tags: ['Equipments'],
        summary: 'Mettre a jour un equipement (GESTIONNAIRE uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/EquipmentUpdateBody' } } },
        },
        responses: {
          200: { description: 'Equipement mis a jour' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Equipement introuvable' },
        },
      },
      delete: {
        tags: ['Equipments'],
        summary: 'Supprimer un equipement (ADMIN, GESTIONNAIRE)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Equipement supprime' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Equipement introuvable' },
        },
      },
    },
    '/api/equipments/{id}/image': {
      post: {
        tags: ['Equipments'],
        summary: 'Uploader une image (ADMIN, GESTIONNAIRE)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Image chargee' },
          400: { description: 'Image invalide (JPG/PNG, 5MB max)' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Equipement introuvable' },
        },
      },
    },
    '/api/equipments/{id}/image/{imageId}': {
      get: {
        tags: ['Equipments'],
        summary: 'Recuperer une image (tous roles)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'imageId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Image binaire' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Image introuvable' },
        },
      },
    },
    // ── MAINTENANCES ─────────────────────────────────────
    '/api/maintenances': {
      post: {
        tags: ['Maintenances'],
        summary: 'Creer une maintenance (TECH uniquement)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/MaintenanceCreateBody' } } },
        },
        responses: {
          201: { description: 'Maintenance creee' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      get: {
        tags: ['Maintenances'],
        summary: 'Lister les maintenances (TECH, ADMIN)',
        parameters: [
          { name: 'equipmentId', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'technicianId', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'type', in: 'query', required: false, schema: { type: 'string', enum: ['PREVENTIVE', 'CORRECTIVE'] } },
        ],
        responses: {
          200: { description: 'Liste des maintenances' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/maintenances/{equipmentId}': {
      get: {
        tags: ['Maintenances'],
        summary: 'Lister les maintenances par equipement (TECH, ADMIN)',
        parameters: [
          { name: 'equipmentId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Liste des maintenances' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/maintenances/{id}': {
      put: {
        tags: ['Maintenances'],
        summary: 'Mettre a jour une maintenance (TECH uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/MaintenanceUpdateBody' } } },
        },
        responses: {
          200: { description: 'Maintenance mise a jour' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Maintenance introuvable' },
        },
      },
      delete: {
        tags: ['Maintenances'],
        summary: 'Supprimer une maintenance (TECH, ADMIN)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Maintenance supprimee' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Maintenance introuvable' },
        },
      },
    },
    // ── BREAKDOWNS ──────────────────────────────────────
    '/api/breakdowns': {
      post: {
        tags: ['Breakdowns'],
        summary: 'Declarer une panne (TECH uniquement)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BreakdownCreateBody' } } },
        },
        responses: {
          201: { description: 'Panne declaree' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      get: {
        tags: ['Breakdowns'],
        summary: 'Lister les pannes (TECH, ADMIN)',
        parameters: [
          { name: 'equipmentId', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'reportedBy', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['OPEN', 'RESOLVED'] } },
          { name: 'severity', in: 'query', required: false, schema: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] } },
        ],
        responses: {
          200: { description: 'Liste des pannes' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/breakdowns/{id}/resolve': {
      put: {
        tags: ['Breakdowns'],
        summary: 'Resoudre une panne (TECH uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Panne resolue' },
          400: { description: 'Panne deja resolue' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Panne introuvable' },
        },
      },
    },
    '/api/breakdowns/{id}': {
      delete: {
        tags: ['Breakdowns'],
        summary: 'Supprimer une panne (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Panne supprimee' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Panne introuvable' },
        },
      },
    },
    // ── E-COMMERCE ─────────────────────────────────────
    '/api/ecommerce/categories': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Lister les categories',
        responses: {
          200: {
            description: 'Liste des categories',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    categories: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ShopCategory' },
                    },
                  },
                },
                example: {
                  categories: [
                    { id: 'cat_1', name: 'Pieces detachees', description: 'Filtres, courroies, valves' },
                  ],
                },
              },
            },
          },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      post: {
        tags: ['E-Commerce'],
        summary: 'Creer une categorie (ADMIN uniquement)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopCategoryCreateBody' } } },
        },
        responses: {
          201: {
            description: 'Categorie creee',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    category: { $ref: '#/components/schemas/ShopCategory' },
                  },
                },
                example: {
                  id: 'cat_1',
                  category: { name: 'Pieces detachees', description: 'Filtres, courroies, valves' },
                },
              },
            },
          },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/ecommerce/categories/{id}': {
      put: {
        tags: ['E-Commerce'],
        summary: 'Mettre a jour une categorie (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopCategoryUpdateBody' } } },
        },
        responses: {
          200: { description: 'Categorie mise a jour' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Categorie introuvable' },
        },
      },
      delete: {
        tags: ['E-Commerce'],
        summary: 'Supprimer une categorie (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Categorie supprimee' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Categorie introuvable' },
        },
      },
    },
    '/api/ecommerce/products': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Lister les produits',
        parameters: [
          { name: 'categoryId', in: 'query', required: false, schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'Liste des produits',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    products: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ShopProduct' },
                    },
                  },
                },
                example: {
                  products: [
                    {
                      id: 'prod_1',
                      name: 'Filtre hydraulique',
                      price: 35000,
                      categoryId: 'cat_1',
                      stock: 12,
                      status: 'ACTIVE',
                      imageUrl: 'http://localhost:3000/api/ecommerce/products/prod_1/image/img_1',
                    },
                  ],
                },
              },
            },
          },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      post: {
        tags: ['E-Commerce'],
        summary: 'Creer un produit (ADMIN uniquement)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopProductCreateBody' } } },
        },
        responses: {
          201: {
            description: 'Produit cree',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    product: { $ref: '#/components/schemas/ShopProduct' },
                  },
                },
                example: {
                  id: 'prod_1',
                  product: {
                    name: 'Filtre hydraulique',
                    price: 35000,
                    categoryId: 'cat_1',
                    stock: 12,
                    status: 'ACTIVE',
                  },
                },
              },
            },
          },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/ecommerce/products/{id}': {
      put: {
        tags: ['E-Commerce'],
        summary: 'Mettre a jour un produit (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopProductUpdateBody' } } },
        },
        responses: {
          200: { description: 'Produit mis a jour' },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Produit introuvable' },
        },
      },
      delete: {
        tags: ['E-Commerce'],
        summary: 'Supprimer un produit (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Produit supprime' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Produit introuvable' },
        },
      },
    },
    '/api/ecommerce/products/{id}/image': {
      post: {
        tags: ['E-Commerce'],
        summary: 'Uploader une image produit (ADMIN uniquement)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Image chargee' },
          400: { description: 'Image invalide (JPG/PNG, 5MB max)' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Produit introuvable' },
        },
      },
    },
    '/api/ecommerce/products/{id}/image/{imageId}': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Recuperer une image produit (public)',
        security: [],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'imageId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Image binaire' },
          404: { description: 'Image introuvable' },
        },
      },
    },
    '/api/ecommerce/cart': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Recuperer le panier (CLIENT, ADMIN)',
        responses: {
          200: {
            description: 'Panier',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ShopCart' },
                example: {
                  uid: 'uid_123',
                  items: [
                    { productId: 'prod_1', quantity: 2 },
                  ],
                },
              },
            },
          },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      put: {
        tags: ['E-Commerce'],
        summary: 'Mettre a jour le panier (CLIENT, ADMIN)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopCartUpdateBody' } } },
        },
        responses: {
          200: {
            description: 'Panier mis a jour',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ShopCart' },
                example: {
                  uid: 'uid_123',
                  items: [
                    { productId: 'prod_1', quantity: 2 },
                  ],
                },
              },
            },
          },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      delete: {
        tags: ['E-Commerce'],
        summary: 'Vider le panier (CLIENT, ADMIN)',
        responses: {
          200: { description: 'Panier vide' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/ecommerce/orders': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Lister les commandes (CLIENT, ADMIN)',
        parameters: [
          { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['PENDING', 'PAID', 'CANCELLED'] } },
          { name: 'all', in: 'query', required: false, schema: { type: 'boolean' } },
        ],
        responses: {
          200: {
            description: 'Liste des commandes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    orders: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ShopOrder' },
                    },
                  },
                },
                example: {
                  orders: [
                    {
                      id: 'order_1',
                      uid: 'uid_123',
                      total: 70000,
                      shippingAddress: 'Cotonou, Benin',
                      status: 'PENDING',
                    },
                  ],
                },
              },
            },
          },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
      post: {
        tags: ['E-Commerce'],
        summary: 'Creer une commande (CLIENT, ADMIN)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopOrderCreateBody' } } },
        },
        responses: {
          201: {
            description: 'Commande creee',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    order: { $ref: '#/components/schemas/ShopOrder' },
                  },
                },
                example: {
                  id: 'order_1',
                  order: {
                    uid: 'uid_123',
                    total: 70000,
                    shippingAddress: 'Cotonou, Benin',
                    status: 'PENDING',
                  },
                },
              },
            },
          },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
    '/api/ecommerce/orders/{id}': {
      get: {
        tags: ['E-Commerce'],
        summary: 'Obtenir une commande par id (CLIENT, ADMIN)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'Commande trouvee',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    order: { $ref: '#/components/schemas/ShopOrder' },
                  },
                },
                example: {
                  order: {
                    id: 'order_1',
                    uid: 'uid_123',
                    total: 70000,
                    shippingAddress: 'Cotonou, Benin',
                    status: 'PENDING',
                  },
                },
              },
            },
          },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Commande introuvable' },
        },
      },
    },
    '/api/ecommerce/orders/{id}/pay': {
      put: {
        tags: ['E-Commerce'],
        summary: 'Payer une commande (CLIENT, ADMIN)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ShopOrderPayBody' } } },
        },
        responses: {
          200: {
            description: 'Commande payee',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    order: { $ref: '#/components/schemas/ShopOrder' },
                  },
                },
                example: {
                  order: {
                    id: 'order_1',
                    uid: 'uid_123',
                    total: 70000,
                    status: 'PAID',
                    paymentMethod: 'MOBILE_MONEY',
                  },
                },
              },
            },
          },
          400: { description: 'Donnees invalides' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
          404: { description: 'Commande introuvable' },
        },
      },
    },
    // ── DASHBOARD ─────────────────────────────────────
    '/api/dashboard/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Resume global (ADMIN uniquement)',
        responses: {
          200: { description: 'Resume du tableau de bord' },
          401: { description: 'Non authentifie' },
          403: { description: 'Acces refuse' },
        },
      },
    },
  },
};

module.exports = { swaggerUi, swaggerDocument };
