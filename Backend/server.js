/**
 * Servidor Backend - SmartyPay PCF1
 * Autor: Karin Valesca Cartes Fuica
 * Fecha: 13/02/2026
 * Evidencia: GA7-220501096-AA5-EV01 Diseño y desarrollo de servicios web-proyecto
 * Descripción: Realizar un servicio web para registro e inicio de sesión.
 */

// 1. IMPORTAR HERRAMIENTAS
const express = require('express');
const cors = require('cors');

// 2. CREAR EL MEDIO
const app = express();
const PORT = 3000;

// =========================================
// MIDDLEWARE
// =========================================

// 3. ENSEÑARLE AL app A HACER LO QUE TENGA QUE HACER

// Permite recibir y entender datos en formato JSON
app.use(express.json());

// Habilita CORS para permitir peticiones desde el frontend
app.use(cors());

// Middleware para logging de peticiones
app.use((req, res, next) => {
    const timestamp = new Date().toLocaleString('es-CO');
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// =========================================
// BASE DE DATOS EN MEMORIA (TEMPORAL)
// =========================================

/**
 * Arreglo que simula una base de datos
 * En producción esto debe ser SQL Server, MongoDB o MySQL según yo escoja)
 */

// 4. RECURSO DE APP (base de datos temporal)
let usuarios = [
    // Usuarios de prueba por defecto
    { 
        id: 1,
        nombreCompleto: 'Administrador Sistema',
        email: 'admin@smartypay.com',
        usuario: 'admin',
        password: '1234',
        tipoUsuario: 'admin',
        numeroUnidad: 'N/A',
        telefono: '+57 300 123 4567',
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        nombreCompleto: 'Usuario Residente',
        email: 'residente@smartypay.com',
        usuario: 'residente',
        password: '1234',
        tipoUsuario: 'residente',
        numeroUnidad: '101',
        telefono: '+57 300 987 6543',
        createdAt: new Date().toISOString()
    }
];

// Contador para IDs autoincrementales
let nextId = 3;

// ============================================
// ENDPOINT: Ruta raíz (Información de la API)
// ============================================

/**
 * GET /
 * Retorna información básica de la API
 */
app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'Bienvenido a SmartyPay API',
        version: '1.0.0',
        autor: 'Karin Valesca Cartes Fuica',
        endpoints: {
            info: 'GET /',
            registro: 'POST /api/registro',
            login: 'POST /api/login',
            usuarios: 'GET /api/usuarios'
        },
        timestamp: new Date().toISOString()
    });
});

// =========================================
// ENDPOINT: Registro de Usuario
// POST /api/registro
// =========================================

/**
 * Registra un nuevo usuario en el sistema
 * Body JSON esperado:
 * {
 *   "nombreCompleto": "Juan Pérez",
 *   "email": "juan@example.com",
 *   "confirmarEmail": "juan@example.com",
 *   "password": "Password123!",
 *   "confirmarPassword": "Password123!",
 *   "tipoUsuario": "residente",
 *   "numeroUnidad": "2101",
 *   "telefono": "+57 300 123 4567"
 * }
 */

// 5. PRIMER PEDIDO: "Quiero registrarme"
app.post('/api/registro', (req, res) => {
    const {
        nombreCompleto,
        email,
        confirmarEmail,
        password,
        confirmarPassword,
        tipoUsuario,
        numeroUnidad,
        telefono
    } = req.body;

    // =========================================
    // VALIDACIONES
    // =========================================

    // Validación 1: Verificar que todos los campos requeridos lleguen
    if (!nombreCompleto || !email || !password || !tipoUsuario || !numeroUnidad || !telefono) {
        return res.status(400).json({
            success: false,
            mensaje: 'Todos los campos son requeridos',
            error: 'CAMPOS_FALTANTES'
        });
    }

    // Validación 2: Verificar que los emails coincidan
    if (email !== confirmarEmail) {
        return res.status(400).json({
            success: false,
            mensaje: 'Los correos electrónicos no coinciden',
            error: 'EMAILS_NO_COINCIDEN'
        });
    }

    // Validación 3: Verificar que las contraseñas coincidan
    if (password !== confirmarPassword) {
        return res.status(400).json({
            success: false,
            mensaje: 'Las contraseñas no coinciden',
            error: 'PASSWORDS_NO_COINCIDEN'
        });
    }

    // Validación 4: Verificar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            mensaje: 'Formato de email inválido',
            error: 'EMAIL_INVALIDO'
        });
    }

    // Validación 5: Verificar longitud mínima de contraseña
    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            mensaje: 'La contraseña debe tener al menos 8 caracteres',
            error: 'PASSWORD_DEBIL'
        });
    }

    // Validación 6: Verificar si el email ya existe
    const emailExiste = usuarios.find(u => u.email === email);
    if (emailExiste) {
        return res.status(409).json({
            success: false,
            mensaje: 'El correo electrónico ya está registrado',
            error: 'EMAIL_DUPLICADO'
        });
    }

    // Validación 7: Generar usuario automáticamente desde el email
    const usuario = email.split('@')[0];

    // Validación 8: Verificar si el usuario ya existe
    const usuarioExiste = usuarios.find(u => u.usuario === usuario);
    if (usuarioExiste) {
        return res.status(409).json({
            success: false,
            mensaje: 'El usuario ya existe',
            error: 'USUARIO_DUPLICADO'
        });
    }

    // =========================================
    // GUARDAR NUEVO USUARIO
    // =========================================

    const nuevoUsuario = {
        id: nextId++,
        nombreCompleto,
        email,
        usuario,
        password, // ⚠️ En producción debe encriptarse con bcrypt por ejemplo
        tipoUsuario,
        numeroUnidad,
        telefono,
        createdAt: new Date().toISOString()
    };

    usuarios.push(nuevoUsuario);

    console.log(`✅ Nuevo usuario registrado: ${email}`);

    // =========================================
    // RESPUESTA EXITOSA
    // =========================================

    return res.status(201).json({
        success: true,
        mensaje: 'Usuario registrado correctamente',
        data: {
            id: nuevoUsuario.id,
            nombreCompleto: nuevoUsuario.nombreCompleto,
            email: nuevoUsuario.email,
            usuario: nuevoUsuario.usuario,
            tipoUsuario: nuevoUsuario.tipoUsuario,
            numeroUnidad: nuevoUsuario.numeroUnidad,
            createdAt: nuevoUsuario.createdAt
        }
    });
});

// =========================================
// ENDPOINT: Login (Autenticación)
// POST /api/login
// =========================================

/**
 * Autentica un usuario en el sistema
 * Body JSON esperado:
 * {
 *   "email": "admin@smartypay.com",
 *   "password": "1234"
 * }
 */

// 6. SEGUNDO PEDIDO: "Quiero entrar"
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    // =========================================
    // VALIDACIONES
    // =========================================

    // Validación 1: Verificar que los datos lleguen completos
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            mensaje: 'Debe ingresar email y contraseña',
            error: 'CREDENCIALES_INCOMPLETAS'
        });
    }

    // Validación 2: Buscar el usuario por email y contraseña
    const encontrado = usuarios.find(
        u => u.email === email && u.password === password
    );

    // =========================================
    // RESPUESTA SEGÚN AUTENTICACIÓN
    // =========================================

    if (encontrado) {
        console.log(`✅ Login exitoso: ${email}`);

        return res.status(200).json({
            success: true,
            mensaje: 'Autenticación satisfactoria',
            data: {
                id: encontrado.id,
                nombreCompleto: encontrado.nombreCompleto,
                email: encontrado.email,
                usuario: encontrado.usuario,
                tipoUsuario: encontrado.tipoUsuario,
                numeroUnidad: encontrado.numeroUnidad
            }
        });
    } else {
        console.log(`❌ Login fallido: ${email}`);

        return res.status(401).json({
            success: false,
            mensaje: 'Error en la autenticación',
            error: 'CREDENCIALES_INVALIDAS'
        });
    }
});

// =========================================================
// ENDPOINT: Listar todos los usuarios (solo para testeo)
// GET /api/usuarios
// =========================================================

/**
 * Retorna la lista de todos los usuarios registrados
 * ⚠️ En producción este endpoint debe estar protegido
 */
app.get('/api/usuarios', (req, res) => {
    // No mostrar las contraseñas en la respuesta
    const usuariosSinPassword = usuarios.map(u => ({
        id: u.id,
        nombreCompleto: u.nombreCompleto,
        email: u.email,
        usuario: u.usuario,
        tipoUsuario: u.tipoUsuario,
        numeroUnidad: u.numeroUnidad,
        telefono: u.telefono,
        createdAt: u.createdAt
    }));

    res.status(200).json({
        success: true,
        total: usuariosSinPassword.length,
        usuarios: usuariosSinPassword
    });
});

// =========================================
// MANEJO DE RUTAS NO ENCONTRADAS
// =========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        mensaje: 'Endpoint no encontrado',
        error: 'NOT_FOUND'
    });
});

// =========================================
// INICIAR EL SERVIDOR
// =========================================

// 7. ABRIR EL PUERTO - PERMITIR ACCESO
app.listen(PORT, () => {
    console.log('🚀 Servidor corriendo en http://localhost:' + PORT);
    console.log('✅ Listo para recibir peticiones');
});