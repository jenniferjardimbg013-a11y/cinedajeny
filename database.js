import * as Crypto from 'expo-crypto';
import * as SQLite from 'expo-sqlite';
import { CAR_CATALOG, FEATURED_CAR_IMAGE } from './carCatalog';

const DATABASE_NAME = 'cinedrive.db';

export async function openDatabase() {
  const database = await SQLite.openDatabaseAsync(DATABASE_NAME);

  await database.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar_uri TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      make TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Superesportivo',
      year INTEGER NOT NULL,
      power_hp INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_uri TEXT,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const carColumns = await database.getAllAsync('PRAGMA table_info(cars)');
  const columnNames = new Set(carColumns.map((column) => column.name));
  const userColumns = await database.getAllAsync('PRAGMA table_info(users)');
  const userColumnNames = new Set(userColumns.map((column) => column.name));

  if (!userColumnNames.has('avatar_uri')) {
    await database.execAsync('ALTER TABLE users ADD COLUMN avatar_uri TEXT');
  }

  if (!columnNames.has('link_url')) {
    await database.execAsync('ALTER TABLE cars ADD COLUMN link_url TEXT');
  }
  if (!columnNames.has('video_url')) {
    await database.execAsync('ALTER TABLE cars ADD COLUMN video_url TEXT');
  }

  const users = await database.getAllAsync('SELECT id FROM users');
  for (const user of users) {
    for (const car of CAR_CATALOG) {
      const existing = await database.getFirstAsync(
        'SELECT id FROM cars WHERE owner_id = ? AND name = ?',
        [user.id, car.name]
      );

      if (!existing) {
        await database.runAsync(
          `INSERT INTO cars
           (owner_id, name, make, category, year, power_hp, description, image_uri, link_url, video_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            user.id,
            car.name,
            car.make,
            car.category,
            car.year,
            car.power_hp,
            car.description,
            car.image_uri,
            car.link_url,
            car.video_url
          ]
        );
      }
    }
  }

  return database;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

export async function registerUser(database, name, email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const salt = bytesToHex(await Crypto.getRandomBytesAsync(16));
  const passwordHash = await hashPassword(password, salt);

  const result = await database.runAsync(
    'INSERT INTO users (name, email, password_salt, password_hash) VALUES (?, ?, ?, ?)',
    [name.trim(), normalizedEmail, salt, passwordHash]
  );

  await database.runAsync(
    `INSERT INTO cars (owner_id, name, make, category, year, power_hp, description, image_uri)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      result.lastInsertRowId,
      'Maserati MCXtrema #24',
      'Maserati',
      'Protótipo de pista',
      2024,
      740,
      'Um protótipo de pista radical, com aerodinâmica de competição e 740 cv.',
      FEATURED_CAR_IMAGE
    ]
  );

  for (const car of CAR_CATALOG) {
    await database.runAsync(
      `INSERT INTO cars
       (owner_id, name, make, category, year, power_hp, description, image_uri, link_url, video_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        result.lastInsertRowId,
        car.name,
        car.make,
        car.category,
        car.year,
        car.power_hp,
        car.description,
        car.image_uri,
        car.link_url,
        car.video_url
      ]
    );
  }

  return {
    id: result.lastInsertRowId,
    name: name.trim(),
    email: normalizedEmail,
    avatar_uri: null
  };
}

export async function authenticateUser(database, email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await database.getFirstAsync(
    'SELECT id, name, email, password_salt, password_hash, avatar_uri FROM users WHERE email = ?',
    [normalizedEmail]
  );

  if (!user) {
    return null;
  }

  const passwordHash = await hashPassword(password, user.password_salt);

  if (passwordHash !== user.password_hash) {
    return null;
  }

  return { id: user.id, name: user.name, email: user.email, avatar_uri: user.avatar_uri };
}
