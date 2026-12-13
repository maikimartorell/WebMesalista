//Require es una funcion de Node.js q permite cargar lo q necesitemos!!!!!!!!!!!!
const express = require('express');
const session = require('express-session'); //Para gestionar las sesiones de los usuarios
//Para guardar las sesiones iniciadas
const FileStore = require('session-file-store')(session); //Para guardar las sesiones en archivos 
const path = require('path'); //Integrado en Node.js paraa trabajar conrutas de archivos y carpetas
const fs = require('fs'); //Para leer escribir y comprobar archivos

//Importar los modulos de rutas
const APIcliente = require('./src/cliente/APIcliente');
const APItrabajador = require('./src/trabajador/APItrabajador');
const APIadmin = require('./src/admin/APIadmin');

//express() devuelve un objeto Express, q tiene los metodos: .get(), .post(), .use(), .set(), .listen()
const app = express();

//Detectar si estamos en produccion, process.env.NODE_ENV === 'production' devuelve un booleano
const PRODUCCION = process.env.NODE_ENV === 'production';

//Leer la configuracion de la web
const RUTA_CONFIGURACION = path.join(__dirname, 'config', 'config.json');

let CONFIGURACION = {};

if (fs.existsSync(RUTA_CONFIGURACION)) {
    CONFIGURACION = JSON.parse(fs.readFileSync(RUTA_CONFIGURACION, 'utf8'));
} else if (PRODUCCION) {
    throw new Error('Falta el archivo config/config.json');
}

//Configuración del servidor
const HOST = CONFIGURACION.listen?.host || '127.0.0.1';
const PUERTO = process.env.PORT || CONFIGURACION.listen?.port || 8092;

//Configuración para confiar en el primer proxy q en este caso sera nginx!!!!!!!!!!!!!
app.set('trust proxy', 1);

//Configuración de EJS
//con .set(...) configuramos opciones de Express
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'vistas'));
app.use(express.static(path.join(__dirname, 'css')));
app.use('/imagenes', express.static(path.join(__dirname, 'imagenes')));

//Permitir recibir datos de formularios a traves de la URL!!!
app.use(express.urlencoded({ extended: true }));

//Configuracion de sesiones
const SESSION_SECRET = process.env.SESSION_SECRET || (!PRODUCCION ? 'clave-de-desarrollo' : null);

if (!SESSION_SECRET) {
    throw new Error('Falta configurar SESSION_SECRET');
}

const MINUTOS_SESION = CONFIGURACION.sesiones?.minutos || 120;
const HTTPS = CONFIGURACION.https ?? PRODUCCION;

//Configuración del almacenamiento de sesiones
const CARPETA_SESIONES = CONFIGURACION.sesiones?.carpeta || path.join(__dirname, 'sesiones');

const RUTA_SESIONES = path.isAbsolute(CARPETA_SESIONES) ? CARPETA_SESIONES : path.join(__dirname, CARPETA_SESIONES);

//Crear la carpeta de sesiones si no existe
fs.mkdirSync(RUTA_SESIONES, {
    recursive: true,
    mode: 0o700
});

//Crear el almacen de sesiones
const almacénSesiones = new FileStore({
    path: RUTA_SESIONES,
    ttl: MINUTOS_SESION * 60,
    reapInterval: 3600,
    retries: 5
});

//Configuración de sesiones
app.use(session({
    name: 'mesalista.sid',
    store: almacénSesiones,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        //La cookie solo se puede enviar con conexiones https
        secure: PRODUCCION && HTTPS,
        maxAge: MINUTOS_SESION * 60 * 1000
    }
}));

//Conectar las rutas de cliente, trabajador y administrador
app.use(APIcliente);
app.use('/trabajador', APItrabajador);
app.use('/admin', APIadmin);

//Iniciar el servidor
app.listen(PUERTO, HOST, () => {
    console.log(`Servidor iniciado en http://${HOST}:${PUERTO}`);
});