// Banco de palabras: 7 categorías × 40, sin repetir entre categorías.
import type { Category } from '@/game/types'

export const WORDS: Record<Category, readonly string[]> = {
  comida: [
    'Pizza', 'Ceviche', 'Sushi', 'Helado', 'Lomo saltado', 'Ají de gallina', 'Causa', 'Anticuchos',
    'Parrillada', 'Hamburguesa', 'Salchipapa', 'Tallarines verdes', 'Arroz con pollo', 'Papa huancaína',
    'Rocoto relleno', 'Tamal', 'Chicharrón', 'Picarones', 'Suspiro limeño', 'Arroz chaufa', 'Tacos',
    'Lasaña', 'Ensalada', 'Sopa', 'Pan con pollo', 'Empanada', 'Torta de chocolate', 'Galletas',
    'Panqueques', 'Hot dog', 'Canchita', 'Mazamorra morada', 'Arroz con leche', 'Leche de tigre',
    'Seco de res', 'Carapulcra', 'Papa rellena', 'Huevo frito', 'Queso', 'Churros',
  ],
  animales: [
    'Perro', 'Gato', 'Llama', 'Alpaca', 'Vicuña', 'Cóndor', 'Delfín', 'Pingüino', 'Tiburón', 'Ballena',
    'León', 'Tigre', 'Elefante', 'Jirafa', 'Mono', 'Oso', 'Lobo marino', 'Cuy', 'Caballo', 'Vaca',
    'Cerdo', 'Gallina', 'Pato', 'Loro', 'Serpiente', 'Cocodrilo', 'Tortuga', 'Rana', 'Mariposa', 'Abeja',
    'Hormiga', 'Araña', 'Murciélago', 'Búho', 'Zorro', 'Conejo', 'Ratón', 'Camello', 'Pulpo', 'Colibrí',
  ],
  lugares: [
    'Playa', 'Aeropuerto', 'Hospital', 'Cine', 'Discoteca', 'Colegio', 'Universidad', 'Biblioteca',
    'Supermercado', 'Mercado', 'Gimnasio', 'Iglesia', 'Cementerio', 'Zoológico', 'Museo', 'Estadio',
    'Parque', 'Restaurante', 'Hotel', 'Banco', 'Farmacia', 'Comisaría', 'Peluquería', 'Panadería',
    'Piscina', 'Cárcel', 'Circo', 'Desierto', 'Selva', 'Montaña', 'Lago', 'Isla', 'Volcán', 'Castillo',
    'Fábrica', 'Oficina', 'Teatro', 'Centro comercial', 'Grifo', 'Karaoke',
  ],
  objetos: [
    'Paraguas', 'Celular', 'Espejo', 'Mochila', 'Reloj', 'Llave', 'Lápiz', 'Tijeras', 'Cuchara',
    'Tenedor', 'Almohada', 'Cama', 'Silla', 'Mesa', 'Lámpara', 'Televisor', 'Control remoto',
    'Audífonos', 'Cargador', 'Billetera', 'Lentes', 'Cepillo de dientes', 'Toalla', 'Jabón', 'Peine',
    'Vela', 'Martillo', 'Escoba', 'Botella', 'Taza', 'Plato', 'Libro', 'Cuaderno', 'Guitarra',
    'Bicicleta', 'Zapatilla', 'Sombrero', 'Bufanda', 'Maleta', 'Refrigeradora',
  ],
  profesiones: [
    'Bombero', 'Médico', 'Chef', 'Profesor', 'Piloto', 'Policía', 'Abogado', 'Enfermero', 'Dentista',
    'Ingeniero', 'Arquitecto', 'Carpintero', 'Electricista', 'Gasfitero', 'Mecánico', 'Peluquero',
    'Panadero', 'Cajero', 'Taxista', 'Cobrador', 'Periodista', 'Fotógrafo', 'Actor', 'Cantante',
    'Bailarín', 'Pintor', 'Veterinario', 'Psicólogo', 'Contador', 'Programador', 'Astronauta',
    'Científico', 'Agricultor', 'Pescador', 'Jardinero', 'Mozo', 'Juez', 'Soldado', 'Albañil',
    'Vendedor ambulante',
  ],
  futbol: [
    'Penal', 'Arquero', 'Tarjeta roja', 'Offside', 'Clásico', 'Gol', 'Árbitro', 'Córner', 'Tiro libre',
    'Hincha', 'Camiseta', 'Chimpunes', 'Pelota', 'Arco', 'Travesaño', 'Barra brava', 'Mundial',
    'Copa América', 'Capitán', 'Delantero', 'Defensa', 'Volante', 'Tarjeta amarilla', 'Saque de banda',
    'Chalaca', 'Huacha', 'Autogol', 'Banca', 'Entrenador', 'VAR', 'Medio tiempo', 'Alargue', 'Vestuario',
    'Pichanga', 'Tribuna', 'Cabezazo', 'Final', 'Descenso', 'Hat-trick', 'Silbato',
  ],
  peru: [
    'Machu Picchu', 'Inca Kola', 'Combi', 'Chifa', 'Gamarra', 'Chicha morada', 'Pisco', 'Cusco',
    'Arequipa', 'Lago Titicaca', 'Líneas de Nazca', 'Río Amazonas', 'Huacachina', 'Mototaxi',
    'Cajón peruano', 'Marinera', 'Cumbia', 'Huayno', 'Chullo', 'Poncho', 'Cebichería', 'Miraflores',
    'Barranco', 'Plaza de Armas', 'Ekeko', 'Turrón', 'Juego de sapo', 'Caballo de paso',
    'Fiestas Patrias', 'Pollería', 'Bodega', 'Huaico', 'Garúa', 'Emoliente', 'Chirimoya', 'Kuélap',
    'Inti Raymi', 'Retablo ayacuchano', 'Lúcuma', 'Panetón',
  ],
}
