const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const xss = require('xss-clean');
const compression = require('compression');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);

// ============ LOGGING SETUP ============
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

const accessLogStream = fs.createWriteStream(path.join(logsDir, 'access.log'), { flags: 'a' });
const morganFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" - :response-time ms';




const allowedOrigins = [
  'https://new-website-bntr.onrender.com',
  'https://poseidon-ml-syu2.onrender.com',
  'http://localhost:5173',
  'http://localhost:8000',
  'https://www.planposeidon.com',
  /\.vercel\.app$/
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    if (origin.match(/^https:\/\/.*\.vercel\.app$/)) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    if (origin.match(/^http:\/\/localhost:\d+$/)) {
      return callback(null, true);
    }
    if (origin === 'https://planposideonfinal-mkhn.vercel.app') {
      return callback(null, true);
    }
    callback(new Error('CORS not allowed for this origin'));
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 600
};





// ============ MIDDLEWARE ============
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  dnsPrefetchControl: true,
  frameguard: { action: "deny" },
  hsts: true,
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  xssFilter: true,
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 5,
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true, legacyHeaders: false,
});
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10,
  message: 'Too many submissions from this IP, please try again later.',
  standardHeaders: true, legacyHeaders: false,
});
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 3,
  message: 'Too many password reset requests. Please try again later.',
  standardHeaders: true, legacyHeaders: false,
});
const clientAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10,
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true, legacyHeaders: false,
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', forgotPasswordLimiter);
app.use('/api/client-auth/login', clientAuthLimiter);
app.use('/api/client-auth/register', clientAuthLimiter);
app.use('/api/leads/submit', submitLimiter);
app.use('/api/leads/submit-corporate', submitLimiter);
app.use(limiter);

app.use(morgan(morganFormat, { stream: accessLogStream }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(xss());
app.use(compression());





app.use(cors(corsOptions));
app.use(cookieParser());

// ============ ENCRYPTION SETUP ============
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
if (!ENCRYPTION_KEY || Buffer.byteLength(ENCRYPTION_KEY, 'utf8') !== 32) {
  console.error('ENCRYPTION_KEY must be exactly 32 BYTES (not characters — watch multi-byte chars)');
  process.exit(1);
}
const ENCRYPTION_KEY_BUFFER = Buffer.from(ENCRYPTION_KEY, 'utf8');
const IV_LENGTH = 16;

function encrypt(text) {
  if (!text) return text;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY_BUFFER, iv);
  let encrypted = cipher.update(text, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  if (!text) return text;
  try {
    const [ivHex, dataHex] = text.split(':');
    if (!ivHex || !dataHex) return text;
    const iv = Buffer.from(ivHex, 'hex');
    const encryptedText = Buffer.from(dataHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY_BUFFER, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString('utf8');
  } catch (error) {
    return null;
  }
}

function hashForLookup(text) {
  if (!text) return text;
  return crypto.createHmac('sha256', ENCRYPTION_KEY_BUFFER).update(text).digest('hex');
}

// ============ EMAIL SETUP ============
let mailer = null;
if (process.env.SMTP_EMAIL && process.env.SMTP_APP_PASSWORD) {
  mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_APP_PASSWORD,
    },
  });
  console.log('✅ Email transporter configured (Gmail SMTP)');
} else {
  console.warn('⚠️  SMTP_EMAIL / SMTP_APP_PASSWORD not set — password reset emails will not be sent');
}

async function sendPasswordResetEmail(toEmail, resetUrl) {
  if (!mailer) {
    console.warn('⚠️  Email not configured — reset link would have been:', resetUrl);
    throw new Error('Email service is not configured on this server.');
  }

  await mailer.sendMail({
    from: `"PlanPoseidon" <${process.env.SMTP_EMAIL}>`,
    to: toEmail,
    subject: 'Reset your PlanPoseidon admin password',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color:#0A1C14;">Password Reset Request</h2>
        <p>We received a request to reset your PlanPoseidon admin password.</p>
        <p>Click the button below to choose a new password. This link expires in 30 minutes.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="background:#CCFF00;color:#0A1C14;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;">
            Reset Password
          </a>
        </p>
        <p style="color:#666;font-size:13px;">If you didn't request this, you can safely ignore this email — your password will not change.</p>
        <p style="color:#999;font-size:12px;word-break:break-all;">Or paste this link into your browser: ${resetUrl}</p>
      </div>
    `,
  });
}

// ============ POSTGRESQL SETUP ============
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// ============ CREATE BASE TABLES ============
async function initializeDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'client' CHECK(role IN ('admin','client')),
        isActive INTEGER NOT NULL DEFAULT 1,
        refreshToken TEXT,
        refreshTokenExpiry TEXT,
        loginAttempts INTEGER NOT NULL DEFAULT 0,
        lockUntil TEXT,
        lastLogin TEXT,
        lastLoginIP TEXT,
        setupComplete INTEGER NOT NULL DEFAULT 0,
        resetToken TEXT,
        resetTokenExpiry TEXT,
        createdAt TEXT NOT NULL DEFAULT NOW(),
        updatedAt TEXT NOT NULL DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT NOT NULL,
        preferredContactTime TEXT,
        password TEXT,
        age INTEGER CHECK(age >= 18 AND age <= 120),
        panCardNumber TEXT,
        aadharNumber TEXT,
        panCardHash TEXT,
        aadharHash TEXT,
        educationLevel TEXT,
        professionalQualification TEXT,
        clientType TEXT CHECK(clientType IN ('Retail','Corporate')),
        debtLoanAmount REAL DEFAULT 0,
        investmentAmount REAL,
        incomeTypes TEXT DEFAULT '[]',
        annualIncome REAL,
        totalNetWorth REAL,
        assetRealEstate REAL DEFAULT 0,
        assetEquity REAL DEFAULT 0,
        assetAlternatives REAL DEFAULT 0,
        assetFixedIncomeAndCash REAL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Scheduled','Registered','Active')),
        profileComplete INTEGER NOT NULL DEFAULT 0,
        notes TEXT,
        submittedAt TEXT NOT NULL DEFAULT NOW(),
        ipAddress TEXT,
        userAgent TEXT,
        registeredAt TEXT,
        occupation TEXT,
        activeIncome REAL DEFAULT 0,
        passiveIncome REAL DEFAULT 0,
        cashFlowStatus TEXT,
        companyPAN TEXT,
        cinNumber TEXT,
        annualRevenue REAL DEFAULT 0,
        ebitda REAL DEFAULT 0,
        totalAssets REAL DEFAULT 0,
        totalDebt REAL DEFAULT 0,
        numberOfEmployees INTEGER DEFAULT 0,
        yearsInOperation INTEGER DEFAULT 0,
        companyAddress TEXT,
        website TEXT,
        corporatefinancialdata TEXT DEFAULT '{}',
        resetToken TEXT,
        resetTokenExpiry TEXT
      )
    `);

    await client.query(`
      ALTER TABLE public.clients
      ADD COLUMN IF NOT EXISTS "resetToken" TEXT,
      ADD COLUMN IF NOT EXISTS "resetTokenExpiry" TEXT
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_panHash ON clients(panCardHash)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_aadharHash ON clients(aadharHash)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients(phone)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_occupation ON clients(occupation)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_cashFlowStatus ON clients(cashFlowStatus)`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id TEXT PRIMARY KEY,
        userId TEXT,
        action TEXT NOT NULL,
        details TEXT,
        ip TEXT,
        userAgent TEXT,
        timestamp TEXT NOT NULL DEFAULT NOW()
      )
    `);

    // ============ REGISTRATION REQUESTS TABLE ============
    await client.query(`
      CREATE TABLE IF NOT EXISTS registration_requests (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
        rejection_reason TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        admin_id TEXT
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_reg_requests_email ON registration_requests(email)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_reg_requests_status ON registration_requests(status)`);

    await client.query('COMMIT');
    console.log('✅ Database tables initialized');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    client.release();
  }
}

// ============ HELPER: ROW <-> DTO TRANSFORMS ============
function clientRowToDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    preferredContactTime: row.preferredcontacttime,
    age: row.age,
    panCardNumber: row.pancardnumber ? decrypt(row.pancardnumber) : null,
    aadharNumber: row.aadharnumber ? decrypt(row.aadharnumber) : null,
    educationLevel: row.educationlevel,
    professionalQualification: row.professionalqualification,
    occupation: row.occupation,
    clientType: row.clienttype,
    debtLoanAmount: row.debtloanamount,
    investmentAmount: row.investmentamount,
    incomeTypes: row.incometypes ? JSON.parse(row.incometypes) : [],
    annualIncome: row.annualincome,
    activeIncome: row.activeincome,
    passiveIncome: row.passiveincome,
    totalNetWorth: row.totalnetworth,
    cashFlowStatus: row.cashflowstatus,
    assets: {
      realEstate: row.assetrealestate || 0,
      equity: row.assetequity || 0,
      alternatives: row.assetalternatives || 0,
      fixedIncomeAndCash: row.assetfixedincomeandcash || 0,
    },
    status: row.status,
    profileComplete: !!row.profilecomplete,
    notes: row.notes,
    submittedAt: row.submittedat,
    registeredAt: row.registeredat,
    hasPassword: !!row.password,
    // Corporate fields
    companyPAN: row.companypan ? decrypt(row.companypan) : null,
    cinNumber: row.cinnumber,
    annualRevenue: row.annualrevenue || 0,
    ebitda: row.ebitda || 0,
    totalAssets: row.totalassets || 0,
    totalDebt: row.totaldebt || 0,
    numberOfEmployees: row.numberofemployees || 0,
    yearsInOperation: row.yearsinoperation || 0,
    companyAddress: row.companyaddress,
    website: row.website,
    corporateFinancialData: row.corporatefinancialdata ? JSON.parse(row.corporatefinancialdata) : {},
    corporateRatios: row.corporatefinancialdata ? calculateCorporateRatios(JSON.parse(row.corporatefinancialdata)) : null
  };
}

function clientRowToAdminDTO(row) {
  if (!row) return null;
  const pan = row.pancardnumber ? decrypt(row.pancardnumber) : null;
  const aadhar = row.aadharnumber ? decrypt(row.aadharnumber) : null;
  const companyPAN = row.companypan ? decrypt(row.companypan) : null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    preferredContactTime: row.preferredcontacttime,
    age: row.age,
    panCardNumber: pan ? pan.slice(0, 5) + '****' + pan.slice(-1) : null,
    aadharNumber: aadhar ? aadhar.slice(0, 4) + '****' + aadhar.slice(-4) : null,
    educationLevel: row.educationlevel,
    professionalQualification: row.professionalqualification,
    occupation: row.occupation,
    clientType: row.clienttype,
    status: row.status,
    cashFlowStatus: row.cashflowstatus,
    profileComplete: !!row.profilecomplete,
    submittedAt: row.submittedat,
    registeredAt: row.registeredat,
    hasPassword: !!row.password,
    debtLoanAmount: row.debtloanamount,
    investmentAmount: row.investmentamount,
    incomeTypes: row.incometypes ? JSON.parse(row.incometypes) : [],
    annualIncome: row.annualincome,
    activeIncome: row.activeincome,
    passiveIncome: row.passiveincome,
    totalNetWorth: row.totalnetworth,
    assets: {
      realEstate: row.assetrealestate || 0,
      equity: row.assetequity || 0,
      alternatives: row.assetalternatives || 0,
      fixedIncomeAndCash: row.assetfixedincomeandcash || 0,
    },
    // Corporate fields
    companyPAN: companyPAN ? companyPAN.slice(0, 5) + '****' + companyPAN.slice(-1) : null,
    cinNumber: row.cinnumber,
    annualRevenue: row.annualrevenue || 0,
    ebitda: row.ebitda || 0,
    totalAssets: row.totalassets || 0,
    totalDebt: row.totaldebt || 0,
    numberOfEmployees: row.numberofemployees || 0,
    yearsInOperation: row.yearsinoperation || 0,
    corporateFinancialData: row.corporatefinancialdata ? JSON.parse(row.corporatefinancialdata) : {},
    corporateRatios: row.corporatefinancialdata ? calculateCorporateRatios(JSON.parse(row.corporatefinancialdata)) : null
  };
}

// ============ CORPORATE RATIO CALCULATIONS ============
// ============ CORPORATE RATIO CALCULATIONS ============
function calculateCorporateRatios(corporateFinancialData) {
  if (!corporateFinancialData || Object.keys(corporateFinancialData).length === 0) {
    return null;
  }

  const years = ['2023F', '2024F', '2025F', '2026F', '2027F', 'Term'];

  // Enterprise Value, Net Debt, Total Debt, Market Cap (static from model)
  const enterpriseValue = 102223;
  const exitMultipleEV = 110027;
  const netDebt = 18642;
  const totalDebt = 19102;
  const marketCap = 126120;

  const valuationBasis = {
    enterpriseValuePerpetuity: enterpriseValue,
    enterpriseValueExitMultiple: exitMultipleEV,
    netDebt: netDebt,
    totalDebt: totalDebt,
    marketCap: marketCap
  };

  const yearlyRatios = years.map(year => {
    // Get values from the form data structure
    const daysInPeriod = Number(corporateFinancialData.revenue?.daysInPeriod?.[year]) || 365;
    const salesVolumePerDay = Number(corporateFinancialData.revenue?.salesVolumePerDay?.[year]) || 0;
    const unitPrice = Number(corporateFinancialData.revenue?.unitPrice?.[year]) || 0;

    // Calculate Revenue = Sales Volume/Day × Days × Unit Price
    const revenue = salesVolumePerDay * daysInPeriod * unitPrice;

    // Calculate COGS from per-unit costs
    const varMaterials = Number(corporateFinancialData.costs?.variable?.materials?.[year]) || 0;
    const varPackaging = Number(corporateFinancialData.costs?.variable?.packaging?.[year]) || 0;
    const varTransport = Number(corporateFinancialData.costs?.variable?.transportation?.[year]) || 0;
    const fixLabor = Number(corporateFinancialData.costs?.fixed?.labor?.[year]) || 0;
    const fixUtilities = Number(corporateFinancialData.costs?.fixed?.utilities?.[year]) || 0;
    const fixInsurance = Number(corporateFinancialData.costs?.fixed?.insurance?.[year]) || 0;

    const totalCostPerUnit = varMaterials + varPackaging + varTransport + fixLabor + fixUtilities + fixInsurance;
    const cogs = totalCostPerUnit * salesVolumePerDay * daysInPeriod;

    // Gross Profit
    const grossProfit = revenue - cogs;

    // Income statement items
    const sgna = Number(corporateFinancialData.incomeStatement?.sgna?.[year]) || 0;
    const other = Number(corporateFinancialData.incomeStatement?.other?.[year]) || 0;
    const depreciation = Number(corporateFinancialData.incomeStatement?.depreciation?.[year]) || 0;
    const interest = Number(corporateFinancialData.incomeStatement?.interest?.[year]) || 0;
    const currentTax = Number(corporateFinancialData.incomeStatement?.currentTax?.[year]) || 0;
    const deferredTax = Number(corporateFinancialData.incomeStatement?.deferredTax?.[year]) || 0;

    // Calculate EBITDA from components: Revenue - COGS - SG&A - Other
    const ebitda = grossProfit - sgna - other;

    // EBIT = EBITDA - Depreciation
    const ebit = ebitda - depreciation;

    // EBT = EBIT - Interest
    const ebt = ebit - interest;

    // Net Income = EBT - Current Tax - Deferred Tax
    const netIncome = ebt - currentTax - deferredTax;

    // Working Capital
    const arDays = Number(corporateFinancialData.workingCapital?.arDays?.[year]) ||
      Number(corporateFinancialData.drivers?.workingCapital?.arDays?.[year]) || 0;
    const inventoryDays = Number(corporateFinancialData.workingCapital?.inventoryDays?.[year]) ||
      Number(corporateFinancialData.drivers?.workingCapital?.inventoryDays?.[year]) || 0;
    const apDays = Number(corporateFinancialData.workingCapital?.apDays?.[year]) ||
      Number(corporateFinancialData.drivers?.workingCapital?.apDays?.[year]) || 0;

    const ar = (revenue * arDays) / daysInPeriod;
    const inventory = (cogs * inventoryDays) / daysInPeriod;
    const ap = (cogs * apDays) / daysInPeriod;
    const currentAssets = ar + inventory;
    const currentLiabilities = ap;

    // Calculate Ratios
    const quickRatio = currentLiabilities > 0
      ? ((currentAssets - inventory) / currentLiabilities).toFixed(1) + 'x'
      : 'N/A';

    const evEbitda = ebitda > 0 && revenue > 0
      ? (enterpriseValue / ebitda).toFixed(1) + 'x'
      : 'N/A';

    const debtEbitda = ebitda > 0
      ? (totalDebt / ebitda).toFixed(1) + 'x'
      : 'N/A';

    const roe = marketCap > 0 && netIncome !== 0
      ? ((netIncome / marketCap) * 100).toFixed(1) + '%'
      : 'N/A';

    const grossMargin = revenue > 0
      ? ((grossProfit / revenue) * 100).toFixed(1) + '%'
      : 'N/A';

    const ebitdaMargin = revenue > 0 && ebitda > 0
      ? ((ebitda / revenue) * 100).toFixed(1) + '%'
      : 'N/A';

    return {
      year,
      ev: enterpriseValue,
      netDebt: netDebt,
      quickRatio,
      evEbitda,
      debtEbitda,
      roe,
      grossMargin,
      ebitdaMargin
    };
  });

  return { valuationBasis, yearlyRatios };
}

function userRowToSafeDTO(row) {
  if (!row) return null;
  const { password, refreshtoken, refreshtokenexpiry, loginattempts, lockuntil, ...safe } = row;
  return safe;
}

// ============ HELPER FUNCTIONS ============
const logActivity = async (userId, action, details, req) => {
  try {
    await pool.query(
      'INSERT INTO activity_logs (id, userId, action, details, ip, userAgent) VALUES ($1, $2, $3, $4, $5, $6)',
      [randomUUID(), userId || null, action, details ? JSON.stringify(details) : null, req?.ip || null, req?.headers?.['user-agent'] || null]
    );
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

const generateTokens = (user, isClient = false) => {
  const secret = isClient ? process.env.CLIENT_JWT_SECRET : process.env.JWT_SECRET;
  const expiry = isClient ? (process.env.CLIENT_JWT_EXPIRY || '7d') : (process.env.JWT_EXPIRY || '15m');
  const refreshExpiry = isClient ? (process.env.CLIENT_JWT_REFRESH_EXPIRY || '30d') : (process.env.JWT_REFRESH_EXPIRY || '7d');

  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: isClient ? 'client' : user.role },
    secret,
    { expiresIn: expiry }
  );
  const refreshToken = jwt.sign(
    { id: user.id, type: isClient ? 'client' : 'admin' },
    isClient ? process.env.CLIENT_JWT_REFRESH_SECRET : process.env.JWT_REFRESH_SECRET,
    { expiresIn: refreshExpiry }
  );
  return { accessToken, refreshToken };
};

const setAuthCookies = (res, accessToken, refreshToken, isClient = false) => {
  const prefix = isClient ? 'client_' : '';
  res.cookie(prefix + 'accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
    maxAge: parseInt(isClient ? process.env.CLIENT_JWT_EXPIRY_MS : process.env.JWT_EXPIRY_MS) || 15 * 60 * 1000
  });
  res.cookie(prefix + 'refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: parseInt(isClient ? process.env.CLIENT_JWT_REFRESH_EXPIRY_MS : process.env.JWT_REFRESH_EXPIRY_MS) || 7 * 24 * 60 * 60 * 1000
  });
};

// ============ AUTH MIDDLEWARE ============
const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken || req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    const user = result.rows[0];
    if (!user || !user.isactive) return res.status(401).json({ message: 'User not found or inactive' });

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expired' });
    return res.status(403).json({ message: 'Invalid token' });
  }
};

const verifyClientToken = async (req, res, next) => {
  try {
    const token = req.cookies.client_accessToken || req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

    const decoded = jwt.verify(token, process.env.CLIENT_JWT_SECRET);
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [decoded.id]);
    const client = result.rows[0];
    if (!client) return res.status(401).json({ message: 'Client not found' });

    if (!client.password) return res.status(401).json({ message: 'Account not fully registered' });

    req.client = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expired' });
    return res.status(403).json({ message: 'Invalid token' });
  }
};

const verifyAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied. Admin only.' });
  next();
};

const sessionTimeout = async (req, res, next) => {
  if (req.user) {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = result.rows[0];
    if (user && user.lastlogin) {
      const inactiveTime = Date.now() - new Date(user.lastlogin).getTime();
      const maxInactiveTime = parseInt(process.env.SESSION_TIMEOUT_MS) || 60 * 60 * 1000;
      if (inactiveTime > maxInactiveTime) {
        return res.status(401).json({ message: 'Session expired. Please login again.' });
      }
    }
  }
  next();
};

// ============ ROUTES ============
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Poseidon Wealth Planners API is running',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      clients: '/api/clients',
      leads: '/api/leads'
    }
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ============ ADMIN AUTH ROUTES ============
// app.post('/api/auth/register', async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' });
//     if (!email || !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
//       return res.status(400).json({ message: 'Invalid email format' });
//     }
//     if (!password || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
//     if (!/[A-Z]/.test(password)) return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
//     if (!/[0-9]/.test(password)) return res.status(400).json({ message: 'Password must contain at least one number' });
//     if (!/[!@#$%^&*]/.test(password)) return res.status(400).json({ message: 'Password must contain at least one special character (!@#$%^&*)' });

//     const existing = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
//     if (existing.rows.length > 0) return res.status(400).json({ message: 'Email already registered' });

//     const hashedPassword = await bcrypt.hash(password, 12);
//     const id = randomUUID();
//     await pool.query(
//       'INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5)',
//       [id, name.trim(), email.toLowerCase(), hashedPassword, 'client']
//     );

//     logActivity(id, 'REGISTER', { email: email.toLowerCase() }, req);

//     res.status(201).json({
//       message: 'User registered successfully',
//       user: { id, name: name.trim(), email: email.toLowerCase(), role: 'client' }
//     });
//   } catch (error) {
//     console.error('Registration error:', error);
//     res.status(500).json({ message: 'Server error during registration' });
//   }
// });


// app.post('/api/auth/forgot-password', async (req, res) => {
//   const genericResponse = {
//     message:
//       'If an account with that email exists, a password reset link has been sent.'
//   };

//   try {
//     const email = req.body.email?.trim().toLowerCase();

//     if (!email) {
//       return res.status(400).json({
//         message: 'Email is required'
//       });
//     }

//     // Find the account in the admin/users table
//     const result = await pool.query(
//       `SELECT id, name, email, role, isActive
//        FROM users
//        WHERE LOWER(email) = $1`,
//       [email]
//     );

//     // IMPORTANT: rows[0], not rows
//     const user = result.rows[0];
//     console.log("the user is", user);
//     // Do not reveal whether an email exists
//     if (!user || !user.isactive) {
//       return res.json(genericResponse);
//     }

//     // Generate a secure, random reset token
//     const resetToken = crypto.randomBytes(32).toString('hex');

//     const resetTokenExpiry = new Date(
//       Date.now() + 30 * 60 * 1000
//     ).toISOString();

//     await pool.query(
//       `UPDATE users
//        SET resetToken = $1,
//            resetTokenExpiry = $2,
//            updatedAt = NOW()
//        WHERE id = $3`,
//       [resetToken, resetTokenExpiry, user.id]
//     );

//     const resetBaseUrl =
//       process.env.RESET_PASSWORD_URL_BASE ||
//       'https://www.planposeidon.com/reset-password';

//     const resetUrl =
//       `${resetBaseUrl}?token=${encodeURIComponent(resetToken)}`;

//     // Send the email
//     await sendPasswordResetEmail(user.email, resetUrl);

//     await logActivity(
//       user.id,
//       'FORGOT_PASSWORD_REQUEST',
//       { email: user.email },
//       req
//     );

//     return res.json(genericResponse);

//   } catch (error) {
//     console.error('Forgot password error:', error.message);

//     return res.status(500).json({
//       message: 'Unable to process the password reset request right now.'
//     });
//   }
// });  

app.post('/api/auth/forgot-password', async (req, res) => {
  const genericResponse = {
    message:
      'If an eligible account with that email exists, a password reset link has been sent.'
  };

  try {
    const email = String(req.body.email || '')
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    // Look in the same table used by client login.
    const result = await pool.query(
      `SELECT id, email, status, password
       FROM public.clients
       WHERE LOWER(TRIM(email)) = $1
       AND status IN ('Scheduled', 'Registered', 'Active')
       LIMIT 1`,
      [email]
    );

    const client = result.rows[0];
    console.log("the forgot password clien tis  ", client);
    console.log('Forgot password lookup:', {
      email,
      rowsFound: result.rowCount,
      clientFound: Boolean(client),
      status: client?.status
    });

    // Return a generic response to avoid revealing account existence.
    if (!client || !client.password) {
      return res.json(genericResponse);
    }

    // Generate a cryptographically random token.
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Token expires in 30 minutes.
    await pool.query(
      `UPDATE public.clients
       SET "resetToken" = $1,
           "resetTokenExpiry" = $2
       WHERE id = $3`,
      [
        resetToken,
        new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        client.id
      ]
    );

    const baseUrl =
      process.env.RESET_PASSWORD_URL_BASE ||
      'https://your-frontend-domain.vercel.app/reset-password';

    const resetUrl =
      `${baseUrl}?token=${encodeURIComponent(resetToken)}`;

    try {
      await sendPasswordResetEmail(client.email, resetUrl);

      logActivity(
        client.id,
        'CLIENT_FORGOT_PASSWORD_REQUEST',
        { email: client.email },
        req
      );
    } catch (emailError) {
      console.error(
        'Client password reset email failed:',
        emailError.message
      );

      // Do not report that an email was sent if delivery failed.
      // The public response remains generic.
      return res.status(500).json({
        message:
          'Unable to process the password reset request right now. Please try again later.'
      });
    }

    return res.json(genericResponse);
  } catch (error) {
    console.error('Client forgot-password error:', error);

    return res.status(500).json({
      message: 'Server error'
    });
  }
});





app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    if (user.lockuntil && new Date(user.lockuntil) > new Date()) {
      const remainingMinutes = Math.ceil((new Date(user.lockuntil) - Date.now()) / 60000);
      return res.status(429).json({ message: `Account locked. Try again in ${remainingMinutes} minutes.` });
    }

    if (!user.isactive) return res.status(401).json({ message: 'Account deactivated. Contact admin.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const attempts = (user.loginattempts || 0) + 1;
      const lockUntil = attempts >= 5 ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null;
      await pool.query('UPDATE users SET loginAttempts = $1, lockUntil = $2, updatedAt = NOW() WHERE id = $3', [attempts, lockUntil, user.id]);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    await pool.query(
      'UPDATE users SET loginAttempts = $1, lockUntil = $2, lastLogin = $3, lastLoginIP = $4, refreshToken = $5, refreshTokenExpiry = $6, updatedAt = NOW() WHERE id = $7',
      [0, null, new Date().toISOString(), req.ip, refreshToken, refreshTokenExpiry, user.id]
    );

    setAuthCookies(res, accessToken, refreshToken);
    logActivity(user.id, 'LOGIN', { email: user.email }, req);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        setupComplete: !!user.setupcomplete
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

app.post('/api/auth/complete-admin-setup', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { newEmail, newPassword } = req.body;

    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.setupcomplete) {
      return res.status(403).json({ message: 'Setup has already been completed for this account.' });
    }

    if (!newEmail || !newEmail.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
    }
    if (!/[0-9]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }
    if (!/[!@#$%^&*]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one special character (!@#$%^&*)' });
    }

    if (newEmail.toLowerCase() !== user.email) {
      const existing = await pool.query('SELECT * FROM users WHERE email = $1', [newEmail.toLowerCase()]);
      if (existing.rows.length > 0) return res.status(400).json({ message: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query(
      'UPDATE users SET email = $1, password = $2, setupComplete = 1, updatedAt = NOW() WHERE id = $3 AND role = $4',
      [newEmail.toLowerCase(), hashedPassword, user.id, 'admin']
    );

    await pool.query('UPDATE users SET refreshToken = NULL, refreshTokenExpiry = NULL, updatedAt = NOW() WHERE id = $1', [user.id]);

    logActivity(user.id, 'COMPLETE_ADMIN_SETUP', { newEmail: newEmail.toLowerCase() }, req);

    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/'
    });
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/'
    });

    res.json({
      success: true,
      message: 'Admin credentials updated. Please log in again with your new credentials.'
    });
  } catch (error) {
    console.error('Complete admin setup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const genericResponse = {
    message: 'If an account with that email exists, a password reset link has been sent.'
  };

  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    console.log(`the Request is coming From the ${email}`);

    const result = await pool.query('SELECT * FROM clients WHERE email = $1', [email.toLowerCase()]);
    console.log("the result is ", result);
    const user = result.rows[0];
    console.log("User Found in DB ", user);
    if (!user || !user.isactive) {
      return res.json(genericResponse);
    }

    console.log("Working till here ");
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await pool.query('UPDATE clients SET resetToken = $1, resetTokenExpiry = $2, updatedAt = NOW() WHERE id = $3', [resetToken, resetTokenExpiry, user.id]);

    const resetUrl = `${process.env.RESET_PASSWORD_URL_BASE || 'https://planposideonfinal-mkhn-1jtj8jgjl-bhavya-luhanas-projects.vercel.app/reset-password'}?token=${resetToken}`;
    console.log("the servr.js reseturl pasword link is ", resetUrl);
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
      logActivity(user.id, 'FORGOT_PASSWORD_REQUEST', { email: user.email }, req);
    } catch (emailError) {
      // Continue even if email fails
    }

    res.json(genericResponse);
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});







app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (!/[A-Z]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
    }
    if (!/[0-9]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }
    if (!/[!@#$%^&*]/.test(newPassword)) {
      return res.status(400).json({ message: 'Password must contain at least one special character (!@#$%^&*)' });
    }

    const result = await pool.query('SELECT * FROM users WHERE resetToken = $1', [token]);
    const user = result.rows[0];

    if (!user || !user.resettokenexpiry || new Date(user.resettokenexpiry) < new Date()) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired. Please request a new one.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query(
      'UPDATE users SET password = $1, resetToken = NULL, resetTokenExpiry = NULL, loginAttempts = 0, lockUntil = NULL, updatedAt = NOW() WHERE id = $2',
      [hashedPassword, user.id]
    );

    await pool.query('UPDATE users SET refreshToken = NULL, refreshTokenExpiry = NULL, updatedAt = NOW() WHERE id = $1', [user.id]);

    logActivity(user.id, 'PASSWORD_RESET_COMPLETED', { email: user.email }, req);

    res.json({ message: 'Password reset successful. Please log in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/refresh', async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    const user = result.rows[0];

    if (!user || user.refreshtoken !== refreshToken || new Date(user.refreshtokenexpiry) < new Date()) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    const refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    await pool.query(
      'UPDATE users SET loginAttempts = $1, lockUntil = $2, lastLogin = $3, lastLoginIP = $4, refreshToken = $5, refreshTokenExpiry = $6, updatedAt = NOW() WHERE id = $7',
      [user.loginattempts, user.lockuntil, user.lastlogin, user.lastloginip, newRefreshToken, refreshTokenExpiry, user.id]
    );

    setAuthCookies(res, accessToken, newRefreshToken);
    res.json({ message: 'Token refreshed' });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

app.post('/api/auth/logout', verifyToken, async (req, res) => {
  try {
    await pool.query('UPDATE users SET refreshToken = NULL, refreshTokenExpiry = NULL, updatedAt = NOW() WHERE id = $1', [req.user.id]);
    logActivity(req.user.id, 'LOGOUT', { email: req.user.email }, req);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/auth/me', verifyToken, sessionTimeout, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(userRowToSafeDTO(user));
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ LEAD SUBMISSION ============
app.post('/api/leads/submit', async (req, res) => {
  try {
    const { name, email, phone, preferredContactTime } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!email || !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }
    if (!phone || !phone.match(/^[0-9]{10}$/)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit phone number' });
    }

    const normalizedEmail = email.toLowerCase();

    const existing = await pool.query('SELECT * FROM clients WHERE email = $1 OR phone = $2 LIMIT 1', [normalizedEmail, phone]);
    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted your details. Our team will contact you shortly.',
        alreadySubmitted: true
      });
    }

    const id = randomUUID();

    await pool.query(
      'INSERT INTO clients (id, name, email, phone, preferredContactTime, ipAddress, userAgent) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, name.trim(), normalizedEmail, phone, preferredContactTime || null, req.ip, req.headers['user-agent'] || null]
    );

    const savedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    const saved = savedResult.rows[0];

    res.status(201).json({
      success: true,
      message: 'Thank you! We will contact you shortly to schedule a consultation.',
      data: { id, submittedAt: saved.submittedat }
    });
  } catch (error) {
    console.error('Lead submission error:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
});

// ============ CORPORATE LEAD SUBMISSION ============
app.post('/api/leads/submit-corporate', async (req, res) => {
  try {
    const {
      companyName, officialMail, officialNumber, ceoName,
      duns, tan, cin, industry, subIndustry, serviceType
    } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({ success: false, message: 'Company name is required' });
    }
    if (!officialMail || !officialMail.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid official mail id' });
    }
    if (!officialNumber || !officialNumber.match(/^[0-9]{10}$/)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit official number' });
    }
    if (!ceoName || !ceoName.trim()) {
      return res.status(400).json({ success: false, message: 'CEO name is required' });
    }
    if (!duns && !cin) {
      return res.status(400).json({ success: false, message: 'Please provide either DUNS or CIN' });
    }
    if (!industry) {
      return res.status(400).json({ success: false, message: 'Industry is required' });
    }
    if (!subIndustry) {
      return res.status(400).json({ success: false, message: 'Sub-Industry is required' });
    }
    if (!serviceType) {
      return res.status(400).json({ success: false, message: 'Type of service is required' });
    }

    const normalizedEmail = officialMail.toLowerCase();
    const normalizedPhone = officialNumber;

    const existing = await pool.query(
      'SELECT * FROM clients WHERE email = $1 OR phone = $2 LIMIT 1',
      [normalizedEmail, normalizedPhone]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted your details. Our team will contact you shortly.',
        alreadySubmitted: true
      });
    }

    const id = randomUUID();

    await pool.query(
      `INSERT INTO clients (
        id, name, email, phone, preferredContactTime, 
        clientType, notes, ipAddress, userAgent
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id, companyName.trim(), normalizedEmail, normalizedPhone, null,
        'Corporate',
        JSON.stringify({
          ceoName: ceoName.trim(), duns: duns || null, tan: tan || null,
          cin: cin || null, industry, subIndustry, serviceType,
          submittedVia: 'corporate-contact-form'
        }),
        req.ip, req.headers['user-agent'] || null
      ]
    );

    const savedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    const saved = savedResult.rows[0];

    logActivity(null, 'CORPORATE_LEAD_SUBMITTED', {
      clientId: saved.id, companyName, industry, serviceType
    }, req);

    res.status(201).json({
      success: true,
      message: 'Thank you! We will contact you shortly to discuss your corporate advisory needs.',
      data: { id, submittedAt: saved.submittedat }
    });
  } catch (error) {
    console.error('Corporate lead submission error:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
});

// ============ ADMIN APPROVE LEAD ============
app.post('/api/admin/leads/:id/approve', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const { notes } = req.body;
    const existingResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const existing = existingResult.rows[0];

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    if (existing.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Lead is already ${existing.status}. Cannot approve again.`
      });
    }

    await pool.query(
      "UPDATE clients SET status = 'Scheduled', notes = COALESCE($1, notes) WHERE id = $2",
      [notes || null, req.params.id]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const updated = updatedResult.rows[0];
    logActivity(req.user.id, 'APPROVE_LEAD', {
      clientId: updated.id, clientName: updated.name, clientEmail: updated.email
    }, req);

    res.json({
      success: true,
      message: 'Lead approved for registration. Client can now register.',
      data: clientRowToAdminDTO(updated)
    });
  } catch (error) {
    console.error('Approve lead error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============ REGISTRATION REQUEST ROUTES (Admin side) ============

// GET all pending registration requests (admin only)
app.get('/api/admin/registration-requests', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, status, rejection_reason, created_at, updated_at
       FROM registration_requests
       WHERE status = 'pending'
       ORDER BY created_at ASC`
    );
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error) {
    console.error('Get registration requests error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST approve a registration request (admin only)
// app.post('/api/admin/registration-requests/:id/approve', verifyToken, verifyAdmin, async (req, res) => {
//   try {
//     const reqResult = await pool.query(
//       'SELECT * FROM registration_requests WHERE id = $1',
//       [req.params.id]
//     );
//     const regReq = reqResult.rows[0];

//     if (!regReq) {
//       return res.status(404).json({ success: false, message: 'Registration request not found' });
//     }
//     if (regReq.status !== 'pending') {
//       return res.status(400).json({ success: false, message: `Request is already ${regReq.status}` });
//     }

//     // Find the client record
//     const clientResult = await pool.query(
//       'SELECT * FROM clients WHERE email = $1',
//       [regReq.email]
//     );
//     const client = clientResult.rows[0];

//     if (!client) {
//       // Mark as rejected since client doesn't exist
//       await pool.query(
//         `UPDATE registration_requests SET status = 'rejected', rejection_reason = $1, updated_at = NOW(), admin_id = $2 WHERE id = $3`,
//         ['Client account not found', req.user.id, req.params.id]
//       );
//       return res.status(404).json({ success: false, message: 'Client account not found for this email' });
//     }

//     // Apply the hashed password and set status to Registered
//     await pool.query(
//       `UPDATE clients SET password = $1, status = 'Registered', registeredAt = NOW() WHERE id = $2`,
//       [regReq.password_hash, client.id]
//     );

//     // Mark registration request as approved
//     await pool.query(
//       `UPDATE registration_requests SET status = 'approved', updated_at = NOW(), admin_id = $1 WHERE id = $2`,
//       [req.user.id, req.params.id]
//     );

//     logActivity(req.user.id, 'APPROVE_REGISTRATION_REQUEST', {
//       requestId: req.params.id, clientEmail: regReq.email
//     }, req);

//     res.json({ success: true, message: 'Registration approved. Client can now login.' });
//   } catch (error) {
//     console.error('Approve registration request error:', error);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// });


app.post(
  '/api/admin/registration-requests/:id/approve',
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    const dbClient = await pool.connect();

    try {
      await dbClient.query('BEGIN');

      // ----------------------------------------
      // 1. Get registration request
      // ----------------------------------------
      const reqResult = await dbClient.query(
        `SELECT *
         FROM registration_requests
         WHERE id = $1
         FOR UPDATE`,
        [req.params.id]
      );

      const regReq = reqResult.rows[0];

      if (!regReq) {
        await dbClient.query('ROLLBACK');

        return res.status(404).json({
          success: false,
          message: 'Registration request not found'
        });
      }

      // ----------------------------------------
      // 2. Make sure request is still pending
      // ----------------------------------------
      if (regReq.status !== 'pending') {
        await dbClient.query('ROLLBACK');

        return res.status(400).json({
          success: false,
          message: `Request is already ${regReq.status}`
        });
      }

      const emailLower = regReq.email.toLowerCase();

      // ----------------------------------------
      // 3. Check if client already exists
      // ----------------------------------------
      const clientResult = await dbClient.query(
        `SELECT *
         FROM clients
         WHERE LOWER(email) = $1
         FOR UPDATE`,
        [emailLower]
      );

      const existingClient = clientResult.rows[0];

      let clientId;

      // =====================================================
      // CASE 1: CLIENT ALREADY EXISTS
      // =====================================================
      if (existingClient) {
        clientId = existingClient.id;

        await dbClient.query(
          `UPDATE clients
           SET
             password = $1,
             status = 'Registered',
             registeredAt = NOW()
           WHERE id = $2`,
          [
            regReq.password_hash,
            existingClient.id
          ]
        );
      }

      // =====================================================
      // CASE 2: NEW CLIENT
      // =====================================================
      else {
        clientId = randomUUID();

        // Since your current registration_requests table
        // doesn't contain name or phone, we generate
        // temporary/default values.
        const generatedName =
          emailLower.split('@')[0] || 'New Client';

        const defaultPhone = 'N/A';

        await dbClient.query(
          `INSERT INTO clients
           (
             id,
             name,
             email,
             phone,
             password,
             status,
             profileComplete,
             registeredAt
           )
           VALUES
           (
             $1,
             $2,
             $3,
             $4,
             $5,
             'Registered',
             0,
             NOW()
           )`,
          [
            clientId,
            generatedName,
            emailLower,
            defaultPhone,
            regReq.password_hash
          ]
        );
      }

      // ----------------------------------------
      // 4. Mark registration request approved
      // ----------------------------------------
      await dbClient.query(
        `UPDATE registration_requests
         SET
           status = 'approved',
           rejection_reason = NULL,
           updated_at = NOW(),
           admin_id = $1
         WHERE id = $2`,
        [
          req.user.id,
          req.params.id
        ]
      );

      // ----------------------------------------
      // 5. Commit transaction
      // ----------------------------------------
      await dbClient.query('COMMIT');

      // ----------------------------------------
      // 6. Activity log
      // ----------------------------------------
      logActivity(
        req.user.id,
        'APPROVE_REGISTRATION_REQUEST',
        {
          requestId: req.params.id,
          clientId,
          clientEmail: emailLower,
          newClient: !existingClient
        },
        req
      );

      // ----------------------------------------
      // 7. Send response
      // ----------------------------------------
      return res.json({
        success: true,
        message: 'Registration approved. Client can now login.',
        requestId: req.params.id,
        clientId,
        status: 'approved',
        newClient: !existingClient
      });

    } catch (error) {
      await dbClient.query('ROLLBACK');

      console.error(
        'Approve registration request error:',
        error
      );

      return res.status(500).json({
        success: false,
        message: 'Server error while approving registration'
      });

    } finally {
      dbClient.release();
    }
  }
);

// POST reject a registration request (admin only)
// app.post('/api/admin/registration-requests/:id/reject', verifyToken, verifyAdmin, async (req, res) => {
//   try {
//     const { reason } = req.body;
//     const reqResult = await pool.query(
//       'SELECT * FROM registration_requests WHERE id = $1',
//       [req.params.id]
//     );
//     const regReq = reqResult.rows[0];

//     if (!regReq) {
//       return res.status(404).json({ success: false, message: 'Registration request not found' });
//     }
//     if (regReq.status !== 'pending') {
//       return res.status(400).json({ success: false, message: `Request is already ${regReq.status}` });
//     }

//     await pool.query(
//       `UPDATE registration_requests SET status = 'rejected', rejection_reason = $1, updated_at = NOW(), admin_id = $2 WHERE id = $3`,
//       [reason || 'Rejected by admin', req.user.id, req.params.id]
//     );

//     logActivity(req.user.id, 'REJECT_REGISTRATION_REQUEST', {
//       requestId: req.params.id, clientEmail: regReq.email, reason
//     }, req);

//     res.json({ success: true, message: 'Registration request rejected.' });
//   } catch (error) {
//     console.error('Reject registration request error:', error);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// });


app.post(
  '/api/admin/registration-requests/:id/reject',
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    try {
      const { rejectionReason } = req.body;

      if (
        !rejectionReason ||
        !rejectionReason.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Rejection reason is required'
        });
      }

      const reqResult = await pool.query(
        `SELECT *
         FROM registration_requests
         WHERE id = $1`,
        [req.params.id]
      );

      const regReq = reqResult.rows[0];

      if (!regReq) {
        return res.status(404).json({
          success: false,
          message: 'Registration request not found'
        });
      }

      if (regReq.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: `Request is already ${regReq.status}`
        });
      }

      await pool.query(
        `UPDATE registration_requests
         SET
           status = 'rejected',
           rejection_reason = $1,
           updated_at = NOW(),
           admin_id = $2
         WHERE id = $3`,
        [
          rejectionReason.trim(),
          req.user.id,
          req.params.id
        ]
      );

      logActivity(
        req.user.id,
        'REJECT_REGISTRATION_REQUEST',
        {
          requestId: req.params.id,
          clientEmail: regReq.email,
          rejectionReason: rejectionReason.trim()
        },
        req
      );

      return res.json({
        success: true,
        message: 'Registration request rejected.',
        requestId: req.params.id,
        status: 'rejected',
        rejectionReason: rejectionReason.trim()
      });

    } catch (error) {
      console.error(
        'Reject registration request error:',
        error
      );

      return res.status(500).json({
        success: false,
        message: 'Server error while rejecting registration'
      });
    }
  }
);



// ============ CLIENT AUTH ROUTES ============
// POST new registration request (client submits, waits for admin approval)
// app.post('/api/client-auth/request-registration', async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
//       return res.status(400).json({ message: 'Please enter a valid email address' });
//     }
//     if (!password || password.length < 8) {
//       return res.status(400).json({ message: 'Password must be at least 8 characters' });
//     }
//     if (!/[A-Z]/.test(password)) {
//       return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
//     }
//     if (!/[0-9]/.test(password)) {
//       return res.status(400).json({ message: 'Password must contain at least one number' });
//     }
//     if (!/[!@#$%^&*]/.test(password)) {
//       return res.status(400).json({ message: 'Password must contain at least one special character (!@#$%^&*)' });
//     }

//     const emailLower = email.toLowerCase();

//     // 2. Check whether an actual account already exists
//     const clientResult = await pool.query(
//       'SELECT * FROM clients WHERE email = $1',
//       [emailLower]
//     );

//     const client = clientResult.rows[0];

//     if (client) {
//       if (
//         client.password &&
//         (client.status === 'Registered' || client.status === 'Active')
//       ) {
//         return res.status(400).json({
//           message: 'This account is already registered. Please login.'
//         });
//       }
//     }

//     // 3. Check existing pending request
//     const existingReqResult = await pool.query(
//       `SELECT id, status
//        FROM registration_requests
//        WHERE email = $1
//        ORDER BY created_at DESC
//        LIMIT 1`,
//       [emailLower]
//     );

//     const existingRequest = existingReqResult.rows[0];

//     if (existingRequest?.status === 'pending') {
//       return res.json({
//         success: true,
//         message: 'A registration request is already pending admin approval.',
//         requestId: existingRequest.id,
//         alreadyPending: true
//       });
//     }

//     // 4. Create NEW registration request
//     const hashedPassword = await bcrypt.hash(password, 12);
//     const requestId = randomUUID();

//     await pool.query(
//       `INSERT INTO registration_requests
//        (id, email, password_hash, status, created_at, updated_at)
//        VALUES ($1, $2, $3, 'pending', NOW(), NOW())`,
//       [requestId, emailLower, hashedPassword]
//     );

//     logActivity(
//       null,
//       'REGISTRATION_REQUEST_SUBMITTED',
//       { requestId, email: emailLower },
//       req
//     );

//     return res.json({
//       success: true,
//       message: 'Registration request submitted. Please wait for admin approval.',
//       requestId
//     });

//   } catch (error) {
//     console.error('Request registration error:', error);

//     return res.status(500).json({
//       message: 'Server error'
//     });
//   }



// });


app.post('/api/client-auth/request-registration', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("Email from first if", email);
    // Validate email

    if (
      !email ||
      !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // -----------------------------
    // Validate password
    // -----------------------------
    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters'
      });
    }

    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least one uppercase letter'
      });
    }

    if (!/[0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least one number'
      });
    }

    if (!/[!@#$%^&*]/.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          'Password must contain at least one special character (!@#$%^&*)'
      });
    }

    const emailLower = email.trim().toLowerCase();


    // Check if an already registered
    // client account exists

    const clientResult = await pool.query(
      `SELECT id, email, password, status
       FROM clients
       WHERE LOWER(email) = $1`,
      [emailLower]
    );

    const client = clientResult.rows[0];

    if (client) {
      if (
        client.password &&
        ['Registered', 'Active'].includes(client.status)
      ) {
        return res.status(400).json({
          success: false,
          message: 'This account is already registered. Please login.'
        });
      }
    }

    // -----------------------------
    // Check existing registration request
    // -----------------------------
    const existingReqResult = await pool.query(
      `SELECT id, status
       FROM registration_requests
       WHERE LOWER(email) = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [emailLower]
    );

    const existingRequest = existingReqResult.rows[0];

    // Existing pending request
    if (existingRequest && existingRequest.status === 'pending') {
      return res.json({
        success: true,
        message:
          'A registration request is already pending admin approval.',
        requestId: existingRequest.id,
        alreadyPending: true
      });
    }

    // -----------------------------
    // Hash password
    // -----------------------------
    const hashedPassword = await bcrypt.hash(password, 12);

    // -----------------------------
    // Create new registration request
    // -----------------------------
    const requestId = randomUUID();

    await pool.query(
      `INSERT INTO registration_requests
       (
         id,
         email,
         password_hash,
         status,
         rejection_reason,
         created_at,
         updated_at,
         admin_id
       )
       VALUES
       (
         $1,
         $2,
         $3,
         'pending',
         NULL,
         NOW(),
         NOW(),
         NULL
       )`,
      [
        requestId,
        emailLower,
        hashedPassword
      ]
    );

    // -----------------------------
    // Log activity
    // -----------------------------
    logActivity(
      null,
      'REGISTRATION_REQUEST_SUBMITTED',
      {
        requestId,
        email: emailLower
      },
      req
    );

    // -----------------------------
    // Response
    // -----------------------------
    return res.status(201).json({
      success: true,
      message:
        'Registration request submitted. Please wait for admin approval.',
      requestId,
      status: 'pending'
    });

  } catch (error) {
    console.error('Request registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// GET polling endpoint — client checks their registration request status
// app.get('/api/client-auth/registration-status/:requestId', async (req, res) => {
//   try {
//     const result = await pool.query(
//       'SELECT id, email, status, rejection_reason, created_at FROM registration_requests WHERE id = $1',
//       [req.params.requestId]
//     );
//     const regReq = result.rows[0];

//     if (!regReq) {
//       return res.status(404).json({ message: 'Registration request not found' });
//     }

//     res.json({
//       success: true,
//       status: regReq.status,
//       rejectionReason: regReq.rejection_reason,
//       email: regReq.email,
//       createdAt: regReq.created_at
//     });
//   } catch (error) {
//     console.error('Registration status check error:', error);
//     res.status(500).json({ message: 'Server error' });
//   }
// });

app.get(
  '/api/client-auth/registration-status/:id',
  async (req, res) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT
           id,
           email,
           status,
           rejection_reason,
           created_at,
           updated_at
         FROM registration_requests
         WHERE id = $1`,
        [id]
      );

      const registrationRequest = result.rows[0];

      if (!registrationRequest) {
        return res.status(404).json({
          success: false,
          message: 'Registration request not found'
        });
      }

      return res.json({
        success: true,
        requestId: registrationRequest.id,
        email: registrationRequest.email,
        status: registrationRequest.status,
        rejectionReason:
          registrationRequest.rejection_reason || null,
        createdAt: registrationRequest.created_at,
        updatedAt: registrationRequest.updated_at
      });

    } catch (error) {
      console.error(
        'Registration status error:',
        error
      );

      return res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
);


app.post('/api/client-auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("email that is from 2nd api " + email);

    if (!email || !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one uppercase letter' });
    }
    if (!/[0-9]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one number' });
    }
    if (!/[!@#$%^&*]/.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one special character (!@#$%^&*)' });
    }

    const result = await pool.query('SELECT * FROM clients WHERE email = $1', [email.toLowerCase()]);
    const client = result.rows[0];

    if (!client) {
      return res.status(400).json({ message: 'No account found with this email. Please submit your details first.' });
    }

    if (client.status === 'Pending') {
      return res.status(400).json({
        message: 'Your submission is still pending approval. We will contact you to schedule a consultation before you can register.'
      });
    }

    if (client.status === 'Scheduled') {
      if (client.password) {
        return res.status(400).json({ message: 'This account is already registered. Please login.' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      await pool.query(
        "UPDATE clients SET password = $1, status = 'Registered', registeredAt = NOW() WHERE id = $2",
        [hashedPassword, client.id]
      );

      const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [client.id]);
      const updated = updatedResult.rows[0];
      logActivity(null, 'CLIENT_REGISTERED', { clientId: updated.id, email: updated.email }, req);

      return res.json({
        message: 'Registration successful! You can now login with your credentials.',
        data: { id: updated.id, email: updated.email, status: updated.status }
      });
    }

    if (client.status === 'Registered' || client.status === 'Active') {
      if (client.password) {
        return res.status(400).json({ message: 'This account is already registered. Please login.' });
      }
      const hashedPassword = await bcrypt.hash(password, 12);
      await pool.query(
        "UPDATE clients SET password = $1, status = 'Registered' WHERE id = $2",
        [hashedPassword, client.id]
      );
      return res.json({ message: 'Account activated. You can now login.' });
    }

    return res.status(400).json({ message: 'Account status does not allow registration.' });
  } catch (error) {
    console.error('Client registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


app.post('/api/client-auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("login is from this ", email);
    // ----------------------------------------
    // Validate input
    // ----------------------------------------
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const emailLower = email.trim().toLowerCase();

    // ----------------------------------------
    // Find approved/registered client
    // ----------------------------------------
    const result = await pool.query(
      `SELECT *
       FROM clients
       WHERE LOWER(email) = $1
       AND status IN ('Scheduled', 'Registered', 'Active')`,
      [emailLower]
    );

    const client = result.rows[0];

    // ----------------------------------------
    // Client doesn't exist
    // ----------------------------------------
    if (!client) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid credentials or account not yet approved'
      });
    }

    // ----------------------------------------
    // Password not configured
    // ----------------------------------------
    if (!client.password) {
      return res.status(400).json({
        success: false,
        message:
          'This account has not been registered yet. Please complete registration first.'
      });
    }

    // ----------------------------------------
    // Compare password
    // ----------------------------------------
    const isMatch = await bcrypt.compare(
      password,
      client.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // ----------------------------------------
    // Generate authentication tokens
    // ----------------------------------------
    const {
      accessToken,
      refreshToken
    } = generateTokens(client, true);

    // ----------------------------------------
    // Set authentication cookies
    // ----------------------------------------
    setAuthCookies(
      res,
      accessToken,
      refreshToken,
      true
    );

    // ----------------------------------------
    // Activity log
    // ----------------------------------------
    logActivity(
      null,
      'CLIENT_LOGIN',
      {
        clientId: client.id,
        email: client.email
      },
      req
    );
    console.log("the login is succefully send response", {
      id: client.id,
      name: client.name,
      email: client.email,
      status: client.status,
      profileComplete: !!client.profilecomplete,
      clientType: client.clienttype
    });
    // ----------------------------------------
    // Response
    // ----------------------------------------
    return res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: client.id,
        name: client.name,
        email: client.email,
        status: client.status,
        profileComplete: !!client.profilecomplete,
        clientType: client.clienttype
      }
    });

  } catch (error) {
    console.error(
      'Client login error:',
      error
    );

    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});


app.post('/api/client-auth/logout', verifyClientToken, (req, res) => {
  try {
    res.clearCookie('client_accessToken');
    res.clearCookie('client_refreshToken');
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Client logout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/client-auth/refresh', async (req, res) => {
  try {
    const refreshToken = req.cookies.client_refreshToken;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

    const decoded = jwt.verify(refreshToken, process.env.CLIENT_JWT_REFRESH_SECRET);
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [decoded.id]);
    const client = result.rows[0];

    if (!client || !client.password) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(client, true);

    setAuthCookies(res, accessToken, newRefreshToken, true);

    res.json({ message: 'Token refreshed' });
  } catch (error) {
    console.error('Client refresh token error:', error);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

app.get('/api/client-auth/me', verifyClientToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.client.id]);
    const client = result.rows[0];
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json(clientRowToDTO(client));
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ CLIENT PROFILE ROUTES ============
app.put('/api/client-auth/profile/complete', verifyClientToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.client.id]);
    const client = result.rows[0];
    if (!client) return res.status(404).json({ success: false, message: 'Client not found' });

    if (client.profilecomplete) {
      return res.status(400).json({ success: false, message: 'Profile already completed' });
    }

    const {
      age, panCardNumber, aadharNumber, educationLevel, professionalQualification,
      occupation, clientType, debtLoanAmount, investmentAmount, incomeTypes,
      annualIncome, activeIncome, passiveIncome, totalNetWorth,
      cashFlowStatus, assets
    } = req.body;

    if (!age || !panCardNumber || !aadharNumber || !educationLevel || !clientType ||
      !investmentAmount || !totalNetWorth) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled to complete your profile.'
      });
    }

    if (!['Retail', 'Corporate'].includes(clientType)) {
      return res.status(400).json({ success: false, message: 'Invalid client type.' });
    }

    if (cashFlowStatus && !['positive', 'negative', 'neutral'].includes(cashFlowStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid cash flow status.' });
    }

    if (!panCardNumber.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid PAN card format (e.g., ABCDE1234F)' });
    }

    if (!aadharNumber.match(/^[0-9]{12}$/)) {
      return res.status(400).json({ success: false, message: 'Aadhar must be 12 digits' });
    }

    const panHash = hashForLookup(panCardNumber);
    const aadharHash = hashForLookup(aadharNumber);
    const existingResult = await pool.query(
      'SELECT * FROM clients WHERE (panCardHash = $1 OR aadharHash = $2) AND id != $3',
      [panHash, aadharHash, client.id]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'A client with this PAN or Aadhar already exists.'
      });
    }

    const a = assets || {};
    const id = client.id;

    await pool.query(
      `UPDATE clients SET 
        age = $1, panCardNumber = $2, aadharNumber = $3, panCardHash = $4, aadharHash = $5,
        educationLevel = $6, professionalQualification = $7, occupation = $8, clientType = $9,
        debtLoanAmount = $10, investmentAmount = $11, incomeTypes = $12, annualIncome = $13,
        activeIncome = $14, passiveIncome = $15, totalNetWorth = $16, assetRealEstate = $17,
        assetEquity = $18, assetAlternatives = $19, assetFixedIncomeAndCash = $20,
        cashFlowStatus = $21, profileComplete = 1, status = 'Active'
      WHERE id = $22`,
      [
        Number(age), encrypt(panCardNumber), encrypt(aadharNumber), panHash, aadharHash,
        educationLevel, professionalQualification || null, occupation || null, clientType,
        Number(debtLoanAmount) || 0, Number(investmentAmount), JSON.stringify(incomeTypes || []),
        Number(annualIncome) || 0, Number(activeIncome) || 0, Number(passiveIncome) || 0,
        Number(totalNetWorth), Number(a.realEstate) || 0, Number(a.equity) || 0,
        Number(a.alternatives) || 0, Number(a.fixedIncomeAndCash) || 0,
        cashFlowStatus || null, id
      ]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
    const updated = updatedResult.rows[0];
    logActivity(null, 'CLIENT_PROFILE_COMPLETED', { clientId: updated.id, email: updated.email }, req);

    res.json({
      success: true,
      message: 'Profile completed successfully!',
      data: clientRowToDTO(updated)
    });
  } catch (error) {
    console.error('Complete profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/client-auth/profile', verifyClientToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.client.id]);
    const client = result.rows[0];
    if (!client) return res.status(404).json({ success: false, message: 'Client not found' });

    const {
      name, phone, preferredContactTime, age, educationLevel,
      professionalQualification, occupation, clientType, debtLoanAmount,
      investmentAmount, incomeTypes, annualIncome, activeIncome, passiveIncome,
      totalNetWorth, cashFlowStatus, assets
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!phone || !phone.match(/^[0-9]{10}$/)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit phone number' });
    }
    if (age && (age < 18 || age > 120)) {
      return res.status(400).json({ success: false, message: 'Age must be between 18 and 120' });
    }

    if (cashFlowStatus && !['positive', 'negative', 'neutral'].includes(cashFlowStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid cash flow status.' });
    }

    const a = assets || {};

    await pool.query(
      `UPDATE clients SET 
        name = $1, phone = $2, preferredContactTime = $3, age = $4,
        educationLevel = $5, professionalQualification = $6, occupation = $7, clientType = $8,
        debtLoanAmount = $9, investmentAmount = $10, incomeTypes = $11, annualIncome = $12,
        activeIncome = $13, passiveIncome = $14, totalNetWorth = $15, assetRealEstate = $16,
        assetEquity = $17, assetAlternatives = $18, assetFixedIncomeAndCash = $19,
        cashFlowStatus = $20
      WHERE id = $21`,
      [
        name.trim(), phone, preferredContactTime || null, age || null,
        educationLevel || null, professionalQualification || null, occupation || null, clientType || null,
        Number(debtLoanAmount) || 0, investmentAmount !== undefined ? Number(investmentAmount) : null,
        JSON.stringify(incomeTypes || []), annualIncome !== undefined ? Number(annualIncome) : null,
        activeIncome !== undefined ? Number(activeIncome) : null, passiveIncome !== undefined ? Number(passiveIncome) : null,
        totalNetWorth !== undefined ? Number(totalNetWorth) : null, Number(a.realEstate) || 0,
        Number(a.equity) || 0, Number(a.alternatives) || 0, Number(a.fixedIncomeAndCash) || 0,
        cashFlowStatus || null, client.id
      ]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [client.id]);
    const updated = updatedResult.rows[0];
    logActivity(null, 'CLIENT_PROFILE_UPDATED', { clientId: updated.id, email: updated.email }, req);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: clientRowToDTO(updated)
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============ CORPORATE PROFILE ROUTE ============
app.put('/api/client-auth/corporate-profile/complete', verifyClientToken, async (req, res) => {
  try {

    console.log("handleSubmit request coming here ok::");
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.client.id]);
    const client = result.rows[0];
    if (!client) return res.status(404).json({ success: false, message: 'Client not found' });

    if (client.profilecomplete) {
      return res.status(400).json({ success: false, message: 'Profile already completed' });
    }

    const {
      companyPAN, cinNumber, companyAddress, website,
      corporateFinancialData
    } = req.body;

    // Validation
    if (!companyPAN || !companyPAN.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid Company PAN format (e.g., ABCDE1234F)' });
    }
    if (!cinNumber || !cinNumber.trim()) {
      return res.status(400).json({ success: false, message: 'Company Registration Number (CIN) is required' });
    }
    if (!corporateFinancialData) {
      return res.status(400).json({ success: false, message: 'Financial data is required' });
    }

    await pool.query(
      `UPDATE clients SET 
        companyPAN = $1, cinNumber = $2, companyAddress = $3, website = $4,
        corporatefinancialdata = $5,
        profileComplete = 1, status = 'Active'
      WHERE id = $6`,
      [
        encrypt(companyPAN.toUpperCase()), cinNumber.trim(),
        companyAddress || null, website || null,
        JSON.stringify(corporateFinancialData), client.id
      ]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [client.id]);
    const updated = updatedResult.rows[0];
    logActivity(null, 'CORPORATE_PROFILE_COMPLETED', { clientId: updated.id, email: updated.email }, req);

    res.json({
      success: true,
      message: 'Corporate profile completed successfully!',
      data: clientRowToDTO(updated)
    });
  } catch (error) {
    console.error('Corporate profile completion error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============ ADMIN CLIENT ROUTES ============
app.get('/api/clients/all', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients ORDER BY submittedAt DESC');
    const rows = result.rows;
    const data = rows.map(clientRowToAdminDTO);
    logActivity(req.user.id, 'VIEW_ALL_CLIENTS', { count: data.length }, req);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});




// ============ CORPORATE PROFILE UPDATE ROUTE ============
app.put('/api/client-auth/corporate-profile', verifyClientToken, async (req, res) => {
  try {


    console.log("the request is coming here when u click update profile");
    const { companyPAN, cinNumber, companyAddress, website, corporateFinancialData } = req.body;

    if (!companyPAN || !companyPAN.match(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid Company PAN format' });
    }
    if (!cinNumber || !cinNumber.trim()) {
      return res.status(400).json({ success: false, message: 'CIN is required' });
    }

    await pool.query(
      `UPDATE clients SET 
        companyPAN = $1, cinNumber = $2, companyAddress = $3, website = $4,
        corporatefinancialdata = $5
      WHERE id = $6`,
      [
        encrypt(companyPAN.toUpperCase()), cinNumber.trim(),
        companyAddress || null, website || null,
        JSON.stringify(corporateFinancialData), req.client.id
      ]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.client.id]);
    const updated = updatedResult.rows[0];
    logActivity(null, 'CORPORATE_PROFILE_UPDATED', { clientId: updated.id, email: updated.email }, req);

    res.json({
      success: true,
      message: 'Corporate profile updated successfully!',
      data: clientRowToDTO(updated)
    });
    console.log("response is here ", {
      success: true,
      message: 'Corporate profile updated successfully!',
      data: clientRowToDTO(updated)
    });
    return;
  } catch (error) {
    console.error('Corporate profile update error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/clients/:id', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const row = result.rows[0];
    if (!row) return res.status(404).json({ success: false, message: 'Client not found' });

    const data = clientRowToDTO(row);
    logActivity(req.user.id, 'VIEW_CLIENT', { clientId: row.id, clientName: row.name }, req);
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/clients/:id/status', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const { status, notes } = req.body;
    if (!['Pending', 'Scheduled', 'Registered', 'Active'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const existingResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const existing = existingResult.rows[0];
    if (!existing) return res.status(404).json({ success: false, message: 'Client not found' });

    await pool.query(
      'UPDATE clients SET status = $1, notes = COALESCE($2, notes) WHERE id = $3',
      [status, notes || null, req.params.id]
    );

    const updatedResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const updated = updatedResult.rows[0];
    logActivity(req.user.id, 'UPDATE_CLIENT_STATUS', {
      clientId: updated.id, clientName: updated.name, newStatus: status
    }, req);

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: clientRowToAdminDTO(updated)
    });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.delete('/api/clients/:id', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const existingResult = await pool.query('SELECT * FROM clients WHERE id = $1', [req.params.id]);
    const existing = existingResult.rows[0];
    if (!existing) return res.status(404).json({ success: false, message: 'Client not found' });

    await pool.query('DELETE FROM clients WHERE id = $1', [req.params.id]);
    logActivity(req.user.id, 'DELETE_CLIENT', { clientId: existing.id, clientName: existing.name }, req);

    res.json({ success: true, message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/clients/stats/summary', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const totalResult = await pool.query('SELECT COUNT(*) AS c FROM clients');
    const total = parseInt(totalResult.rows[0].c);

    const pendingResult = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status = 'Pending'");
    const pending = parseInt(pendingResult.rows[0].c);

    const scheduledResult = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status = 'Scheduled'");
    const scheduled = parseInt(scheduledResult.rows[0].c);

    const registeredResult = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status = 'Registered'");
    const registered = parseInt(registeredResult.rows[0].c);

    const activeResult = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status = 'Active'");
    const active = parseInt(activeResult.rows[0].c);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayResult = await pool.query('SELECT COUNT(*) AS c FROM clients WHERE submittedAt >= $1', [today.toISOString()]);
    const todaySubmissions = parseInt(todayResult.rows[0].c);

    res.json({
      success: true,
      data: { total, pending, scheduled, registered, active, todaySubmissions }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/logs', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const result = await pool.query('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT $1', [limit]);
    const rows = result.rows;
    const data = rows.map(r => ({ ...r, details: r.details ? JSON.parse(r.details) : null }));
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ============ CSV EXPORT ============
app.get('/api/clients/export/csv', verifyToken, verifyAdmin, sessionTimeout, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clients');
    const rows = result.rows;

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'No clients to export' });
    }

    const headers = [
      'Name', 'Email', 'Phone', 'Age', 'PAN Card', 'Aadhar Number',
      'Education Level', 'Professional Qualification', 'Occupation',
      'Client Type', 'Debt/Loan Amount', 'Investment Amount', 'Income Types',
      'Annual Income', 'Active Income', 'Passive Income', 'Total Net Worth',
      'Cash Flow Status', 'Real Estate Assets', 'Equity Assets',
      'Alternative Assets', 'Fixed Income & Cash', 'Status',
      'Profile Complete', 'Submitted At', 'Registered At',
      'Company PAN', 'CIN', 'Annual Revenue', 'EBITDA',
      'Total Assets', 'Total Debt', 'Employees', 'Years in Operation'
    ];

    const csvRows = [];
    csvRows.push(headers.join(','));

    rows.forEach(row => {
      const pan = row.pancardnumber ? decrypt(row.pancardnumber) : '';
      const aadhar = row.aadharnumber ? decrypt(row.aadharnumber) : '';
      const companyPAN = row.companypan ? decrypt(row.companypan) : '';
      const incomeTypes = row.incometypes ? JSON.parse(row.incometypes).join('; ') : '';

      const escape = (value) => {
        if (value === null || value === undefined) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvRow = [
        escape(row.name), escape(row.email), escape(row.phone), escape(row.age),
        escape(pan), escape(aadhar), escape(row.educationlevel),
        escape(row.professionalqualification), escape(row.occupation),
        escape(row.clienttype), escape(row.debtloanamount), escape(row.investmentamount),
        escape(incomeTypes), escape(row.annualincome), escape(row.activeincome),
        escape(row.passiveincome), escape(row.totalnetworth), escape(row.cashflowstatus),
        escape(row.assetrealestate), escape(row.assetequity), escape(row.assetalternatives),
        escape(row.assetfixedincomeandcash), escape(row.status),
        escape(row.profilecomplete ? 'Yes' : 'No'), escape(row.submittedat),
        escape(row.registeredat || ''), escape(companyPAN), escape(row.cinnumber),
        escape(row.annualrevenue), escape(row.ebitda), escape(row.totalassets),
        escape(row.totaldebt), escape(row.numberofemployees), escape(row.yearsinoperation)
      ];
      csvRows.push(csvRow.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\n');

    logActivity(req.user.id, 'EXPORT_CSV', {
      count: rows.length,
      exportedBy: req.user.email
    }, req);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=clients_${new Date().toISOString().split('T')[0]}.csv`);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Pragma', 'no-cache');

    res.send(csvContent);

  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ success: false, message: 'Error generating CSV export' });
  }
});

// ============ ERROR HANDLING ============
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    error: err.message, stack: err.stack,
    url: req.originalUrl, method: req.method, ip: req.ip
  };
  fs.appendFile(path.join(logsDir, 'error.log'), JSON.stringify(errorLog) + '\n', () => { });

  if (err.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' });
  if (err.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expired' });

  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });
});

// ============ START SERVER ============
const PORT = process.env.PORT || 8000;

async function startServer() {
  try {
    await initializeDatabase();

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
      createDefaultAdmin();
    });

    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        pool.end();
        console.log('PostgreSQL connection closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// ============ CREATE DEFAULT ADMIN ============
async function createDefaultAdmin() {
  try {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.warn('⚠️  DEFAULT_ADMIN_EMAIL / DEFAULT_ADMIN_PASSWORD not set — skipping default admin creation');
      return;
    }

    const existing = await pool.query('SELECT * FROM users WHERE email = $1', [adminEmail.toLowerCase()]);
    if (existing.rows.length > 0) return;

    bcrypt.hash(adminPassword, 12).then(async (hashedPassword) => {
      await pool.query(
        'INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5)',
        [randomUUID(), 'Super Admin', adminEmail.toLowerCase(), hashedPassword, 'admin']
      );
      console.log('✅ Default admin created from .env credentials');
    });
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
}

startServer();