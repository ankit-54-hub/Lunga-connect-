import { LanguageCode, Unit, Badge, LanguageInfo } from "../types";

export const AVAILABLE_LANGUAGES: LanguageInfo[] = [
  { code: "spanish", name: "Spanish", flag: "🇪🇸", nativeName: "Español" },
  { code: "french", name: "French", flag: "🇫🇷", nativeName: "Français" },
  { code: "japanese", name: "Japanese", flag: "🇯🇵", nativeName: "日本語" },
];

export const BADGES: Badge[] = [
  {
    id: "first-step",
    title: "First Step",
    description: "Earn your first 50 XP points",
    icon: "Award",
    xpRequired: 50,
  },
  {
    id: "xp-collector",
    title: "XP Pioneer",
    description: "Reach 250 XP total",
    icon: "Trophy",
    xpRequired: 250,
  },
  {
    id: "polyglot-aspirant",
    title: "Polyglot Aspirant",
    description: "Complete 3 distinct lessons",
    icon: "Cpu",
    lessonsRequired: 3,
  },
  {
    id: "lesson-master",
    title: "Lesson Scholar",
    description: "Complete 8 lessons successfully",
    icon: "BookOpen",
    lessonsRequired: 8,
  },
  {
    id: "streak-starter",
    title: "Consistent Learner",
    description: "Maintain a 1-day study streak",
    icon: "Flame",
    streakRequired: 1,
  },
  {
    id: "streak-expert",
    title: "Unstoppable",
    description: "Achieve a 3-day study streak",
    icon: "Zap",
    streakRequired: 3,
  },
];

export const lessonsData: Record<LanguageCode, Unit[]> = {
  spanish: [
    {
      id: 1,
      title: "Unit 1: Essentials",
      description: "Learn to introduce yourself, count from 1 to 5, and name basic colors in Spanish.",
      lessons: [
        {
          id: "greetings",
          title: "Greetings",
          description: "Master basic greetings like Hello, Goodbye, and Thank you.",
          xpWorth: 20,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "Hello", translation: "Hola", pronunciation: "OH-lah", example: "¡Hola! ¿Cómo estás?" },
            { word: "Goodbye", translation: "Adiós", pronunciation: "ah-DYOHS", example: "Adiós, mi amigo." },
            { word: "Thank you", translation: "Gracias", pronunciation: "GRAH-syahs", example: "Muchas gracias por la comida." },
            { word: "Please", translation: "Por favor", pronunciation: "por fah-VOR", example: "Un agua, por favor." },
          ],
          questions: [
            {
              id: "es-g1",
              type: "multiple-choice",
              questionText: "How do you say 'Hello' in Spanish?",
              options: ["Adiós", "Gracias", "Hola", "Por favor"],
              correctAnswer: "Hola",
            },
            {
              id: "es-g2",
              type: "match",
              questionText: "Match the English words with their Spanish translations:",
              pairs: [
                { word: "Goodbye", translation: "Adiós" },
                { word: "Thank you", translation: "Gracias" },
                { word: "Please", translation: "Por favor" },
              ],
            },
            {
              id: "es-g3",
              type: "fill-blank",
              questionText: "Complete the sentence: 'How are you?' in Spanish. (cómo)",
              options: ["cómo", "gracias", "hola", "dónde"],
              correctAnswer: "cómo",
            },
          ],
        },
        {
          id: "numbers",
          title: "Numbers 1-5",
          description: "Count from one to five with simple identification exercises.",
          xpWorth: 20,
          icon: "Binary",
          vocabulary: [
            { word: "One", translation: "Uno", pronunciation: "OO-noh", example: "Tengo un hermano." },
            { word: "Two", translation: "Dos", pronunciation: "dohs", example: "Dos cafés, por favor." },
            { word: "Three", translation: "Tres", pronunciation: "trehs", example: "Tres manzanas rojas." },
            { word: "Four", translation: "Cuatro", pronunciation: "KWAH-troh", example: "Hay cuatro estaciones." },
            { word: "Five", translation: "Cinco", pronunciation: "SEEN-koh", example: "Cinco minutos más." },
          ],
          questions: [
            {
              id: "es-n1",
              type: "multiple-choice",
              questionText: "Which Spanish number translates to 'Three'?",
              options: ["Uno", "Dos", "Tres", "Cuatro"],
              correctAnswer: "Tres",
            },
            {
              id: "es-n2",
              type: "match",
              questionText: "Match numbers to translations:",
              pairs: [
                { word: "One", translation: "Uno" },
                { word: "Four", translation: "Cuatro" },
                { word: "Five", translation: "Cinco" },
              ],
            },
            {
              id: "es-n3",
              type: "fill-blank",
              questionText: "Fill in the blank: Uno, Dos, _____",
              options: ["Tres", "Cinco", "Cuatro", "Diez"],
              correctAnswer: "Tres",
            },
          ],
        },
        {
          id: "colors",
          title: "Colors",
          description: "Express your environment using common color descriptions.",
          xpWorth: 20,
          icon: "Palette",
          vocabulary: [
            { word: "Red", translation: "Rojo", pronunciation: "ROH-hoh", example: "La manzana es roja." },
            { word: "Blue", translation: "Azul", pronunciation: "ah-ZOOL", example: "El cielo es azul." },
            { word: "Green", translation: "Verde", pronunciation: "BAIR-deh", example: "La hierba es verde." },
            { word: "Yellow", translation: "Amarillo", pronunciation: "ah-mah-REE-yoh", example: "El sol es amarillo." },
            { word: "White", translation: "Blanco", pronunciation: "BLAHN-koh", example: "La nieve es blanca." },
          ],
          questions: [
            {
              id: "es-c1",
              type: "multiple-choice",
              questionText: "What color is 'Rojo'?",
              options: ["Blue", "Red", "Green", "Yellow"],
              correctAnswer: "Red",
            },
            {
              id: "es-c2",
              type: "match",
              questionText: "Match these Spanish and English colors:",
              pairs: [
                { word: "Blue", translation: "Azul" },
                { word: "Green", translation: "Verde" },
                { word: "White", translation: "Blanco" },
              ],
            },
            {
              id: "es-c3",
              type: "fill-blank",
              questionText: "Choose the target color: El sol es _____ (yellow).",
              options: ["rojo", "amarillo", "azul", "verde"],
              correctAnswer: "amarillo",
            },
          ],
        },
      ],
    },
    {
      id: 2,
      title: "Unit 2: Daily Life",
      description: "Navigate dining experiences, talk about family members, and understand essential travel items.",
      lessons: [
        {
          id: "food",
          title: "Food",
          description: "Identify key food items like bread, apples, water, and milk.",
          xpWorth: 25,
          icon: "GlassWater",
          vocabulary: [
            { word: "Water", translation: "El agua", pronunciation: "el AH-gwah", example: "Quiero beber un vaso de agua." },
            { word: "Bread", translation: "El pan", pronunciation: "el pahn", example: "El pan caliente está rico." },
            { word: "Milk", translation: "La leche", pronunciation: "la LEH-cheh", example: "Leche con chocolate." },
            { word: "Apple", translation: "La manzana", pronunciation: "la mahn-ZAH-nah", example: "Me gusta la manzana verde." },
          ],
          questions: [
            {
              id: "es-f1",
              type: "multiple-choice",
              questionText: "How do you say 'Water' in Spanish?",
              options: ["El pan", "El agua", "La leche", "La manzana"],
              correctAnswer: "El agua",
            },
            {
              id: "es-f2",
              type: "match",
              questionText: "Match the food words:",
              pairs: [
                { word: "Bread", translation: "Pan" },
                { word: "Apple", translation: "Manzana" },
                { word: "Milk", translation: "Leche" },
              ],
            },
            {
              id: "es-f3",
              type: "fill-blank",
              questionText: "Complete: Yo como una _____ (apple).",
              options: ["pan", "manzana", "agua", "leche"],
              correctAnswer: "manzana",
            },
          ],
        },
        {
          id: "family",
          title: "Family",
          description: "Learn to speak about family members: mother, father, brother, and sister.",
          xpWorth: 25,
          icon: "Users",
          vocabulary: [
            { word: "Mother", translation: "Madre", pronunciation: "MAH-dreh", example: "Mi madre es muy amable." },
            { word: "Father", translation: "Padre", pronunciation: "PAH-dreh", example: "Mi padre trabaja mucho." },
            { word: "Brother", translation: "Hermano", pronunciation: "air-MAH-noh", example: "Mi hermano juega fútbol." },
            { word: "Sister", translation: "Hermana", pronunciation: "air-MAH-nah", example: "Tengo una hermana menor." },
          ],
          questions: [
            {
              id: "es-fml1",
              type: "multiple-choice",
              questionText: "Who is your 'Madre'?",
              options: ["Father", "Mother", "Brother", "Sister"],
              correctAnswer: "Mother",
            },
            {
              id: "es-fml2",
              type: "match",
              questionText: "Match family members:",
              pairs: [
                { word: "Father", translation: "Padre" },
                { word: "Brother", translation: "Hermano" },
                { word: "Sister", translation: "Hermana" },
              ],
            },
            {
              id: "es-fml3",
              type: "fill-blank",
              questionText: "Complete: Mi _____ (brother) es alto.",
              options: ["madre", "padre", "hermano", "hermana"],
              correctAnswer: "hermano",
            },
          ],
        },
        {
          id: "travel",
          title: "Travel",
          description: "Get around with words for tickets, airports, stations, and hotels.",
          xpWorth: 25,
          icon: "Compass",
          vocabulary: [
            { word: "Hotel", translation: "Hotel", pronunciation: "oh-TEL", example: "El hotel está cerca del mar." },
            { word: "Ticket", translation: "Boleto", pronunciation: "boh-LEH-toh", example: "Necesito comprar un boleto de autobús." },
            { word: "Suitcase", translation: "Maleta", pronunciation: "mah-LEH-tah", example: "Mi maleta es de color azul." },
            { word: "Station", translation: "Estación", pronunciation: "es-tah-SYOHN", example: "Vamos a la estación de tren." },
          ],
          questions: [
            {
              id: "es-t1",
              type: "multiple-choice",
              questionText: "What is 'Hotel' in Spanish?",
              options: ["Aeropuerto", "Hotel", "Maleta", "Boleto"],
              correctAnswer: "Hotel",
            },
            {
              id: "es-t2",
              type: "match",
              questionText: "Match the travel items:",
              pairs: [
                { word: "Ticket", translation: "Boleto" },
                { word: "Suitcase", translation: "Maleta" },
                { word: "Station", translation: "Estación" },
              ],
            },
            {
              id: "es-t3",
              type: "fill-blank",
              questionText: "Complete: El tren llega a la _____ (station).",
              options: ["boleto", "estación", "maleta", "hotel"],
              correctAnswer: "estación",
            },
          ],
        },
      ],
    },
    {
      id: 3,
      title: "Unit 3: Integration",
      description: "Manage shopping budgets, perfect daily dialog, and understand Spanish cultural keywords.",
      lessons: [
        {
          id: "shopping",
          title: "Shopping",
          description: "Learn terms for money, prices, cheap, expensive, and shops.",
          xpWorth: 30,
          icon: "ShoppingBag",
          vocabulary: [
            { word: "Money", translation: "Dinero", pronunciation: "dee-NEH-roh", example: "No tengo suficiente dinero." },
            { word: "Price", translation: "Precio", pronunciation: "PREH-syoh", example: "El precio de este libro es alto." },
            { word: "Cheap", translation: "Barato", pronunciation: "bah-RAH-toh", example: "La comida local es barata." },
            { word: "Expensive", translation: "Caro", pronunciation: "KAH-roh", example: "El hotel de lujo es muy caro." },
          ],
          questions: [
            {
              id: "es-s1",
              type: "multiple-choice",
              questionText: "What does 'Caro' mean?",
              options: ["Cheap", "Expensive", "Free", "Clean"],
              correctAnswer: "Expensive",
            },
            {
              id: "es-s2",
              type: "match",
              questionText: "Match shopping terms:",
              pairs: [
                { word: "Money", translation: "Dinero" },
                { word: "Price", translation: "Precio" },
                { word: "Cheap", translation: "Barato" },
              ],
            },
            {
              id: "es-s3",
              type: "fill-blank",
              questionText: "Complete: Necesito pagar con _____ (money).",
              options: ["caro", "dinero", "barato", "tienda"],
              correctAnswer: "dinero",
            },
          ],
        },
        {
          id: "conversations",
          title: "Daily Conversations",
          description: "Express needs: Where is?, Excuse me, Yes, and No.",
          xpWorth: 30,
          icon: "Languages",
          vocabulary: [
            { word: "Where is?", translation: "¿Dónde está?", pronunciation: "DOHN-deh es-TAH", example: "¿Dónde está la biblioteca?" },
            { word: "Excuse me", translation: "Disculpe", pronunciation: "dees-KOOL-peh", example: "Disculpe, ¿puedo pasar?" },
            { word: "Yes", translation: "Sí", pronunciation: "see", example: "Sí, quiero ir." },
            { word: "No", translation: "No", pronunciation: "noh", example: "No, gracias." },
          ],
          questions: [
            {
              id: "es-conv1",
              type: "multiple-choice",
              questionText: "How do you ask 'Where is?' in Spanish?",
              options: ["¿Cómo estás?", "¿Dónde está?", "Disculpe", "Por favor"],
              correctAnswer: "¿Dónde está?",
            },
            {
              id: "es-conv2",
              type: "match",
              questionText: "Match basic remarks:",
              pairs: [
                { word: "Excuse me", translation: "Disculpe" },
                { word: "Yes", translation: "Sí" },
                { word: "No", translation: "No" },
              ],
            },
            {
              id: "es-conv3",
              type: "fill-blank",
              questionText: "Complete: _____, ¿dónde está el baño? (Excuse me)",
              options: ["Sí", "No", "Disculpe", "Gracias"],
              correctAnswer: "Disculpe",
            },
          ],
        },
        {
          id: "culture",
          title: "Culture",
          description: "Describe music, dance, local food, and festivals.",
          xpWorth: 30,
          icon: "CalendarDays",
          vocabulary: [
            { word: "Music", translation: "Música", pronunciation: "MOO-see-kah", example: "Escucho música española." },
            { word: "Dance", translation: "Baile", pronunciation: "BY-leh", example: "El flamenco es un baile tradicional." },
            { word: "Party", translation: "Fiesta", pronunciation: "FYEHS-tah", example: "¡Hay una fiesta esta noche!" },
          ],
          questions: [
            {
              id: "es-clt1",
              type: "multiple-choice",
              questionText: "What is the translation for 'Fiesta'?",
              options: ["Work", "Party", "Study", "Sleep"],
              correctAnswer: "Party",
            },
            {
              id: "es-clt2",
              type: "match",
              questionText: "Match cultural terms:",
              pairs: [
                { word: "Music", translation: "Música" },
                { word: "Dance", translation: "Baile" },
                { word: "Festival", translation: "Fiesta" },
              ],
            },
            {
              id: "es-clt3",
              type: "fill-blank",
              questionText: "Complete: Me encanta la _____ (music) de España.",
              options: ["baile", "música", "fiesta", "guitarra"],
              correctAnswer: "música",
            },
          ],
        },
      ],
    },
    {
      id: 4,
      title: "Unit 4: Social & Places",
      description: "Talk about your lifestyle, meet friends, and learn vocabulary for popular locations around the neighborhood.",
      lessons: [
        {
          id: "hobbies",
          title: "Hobbies",
          description: "Learn to describe your free time activities, reading, and sports.",
          xpWorth: 35,
          icon: "Sparkles",
          vocabulary: [
            { word: "Book", translation: "El libro", pronunciation: "el LEE-broh", example: "Leo un libro interesante." },
            { word: "To run", translation: "Correr", pronunciation: "coh-RREHR", example: "Me gusta correr por la mañana." },
            { word: "To read", translation: "Leer", pronunciation: "leh-EHR", example: "Quiero leer en el parque." },
            { word: "Sports", translation: "Los deportes", pronunciation: "lohs deh-POR-tehs", example: "Él practica muchos deportes." },
            { word: "Music", translation: "La música", pronunciation: "la MOO-see-kah", example: "La música alegra el corazón." },
          ],
          questions: [
            {
              id: "es-h1",
              type: "multiple-choice",
              questionText: "What does 'Leer' mean?",
              options: ["To run", "To read", "To sing", "To play"],
              correctAnswer: "To read",
            },
            {
              id: "es-h2",
              type: "match",
              questionText: "Match hobbies terms:",
              pairs: [
                { word: "Book", translation: "Libro" },
                { word: "To run", translation: "Correr" },
                { word: "Sports", translation: "Deportes" },
              ],
            },
            {
              id: "es-h3",
              type: "fill-blank",
              questionText: "Complete description: Me encanta escuchar _____ (music).",
              options: ["libro", "correr", "música", "deportes"],
              correctAnswer: "música",
            },
          ],
        },
        {
          id: "town",
          title: "Places in Town",
          description: "Navigate your town with words for parks, restaurants, streets, and shops.",
          xpWorth: 35,
          icon: "MapPin",
          vocabulary: [
            { word: "Park", translation: "El parque", pronunciation: "el PAR-keh", example: "Juego con mi perro en el parque." },
            { word: "Restaurant", translation: "El restaurante", pronunciation: "el res-tow-RAHN-teh", example: "Cenamos en el restaurante." },
            { word: "Store", translation: "La tienda", pronunciation: "la TYEHN-dah", example: "La tienda vende ropa bonita." },
            { word: "Street", translation: "La calle", pronunciation: "la KAH-yeh", example: "Camino por la calle principal." },
            { word: "Friend", translation: "El amigo", pronunciation: "el ah-MEE-goh", example: "Mi amigo vive cerca." },
          ],
          questions: [
            {
              id: "es-tow1",
              type: "multiple-choice",
              questionText: "What is 'Restaurant' in Spanish?",
              options: ["El parque", "El restaurante", "La tienda", "La calle"],
              correctAnswer: "El restaurante",
            },
            {
              id: "es-tow2",
              type: "match",
              questionText: "Match town locations:",
              pairs: [
                { word: "Park", translation: "Parque" },
                { word: "Store", translation: "Tienda" },
                { word: "Friend", translation: "Amigo" },
              ],
            },
            {
              id: "es-tow3",
              type: "fill-blank",
              questionText: "Complete: Cruzo la _____ (street) con cuidado.",
              options: ["parque", "tienda", "calle", "restaurante"],
              correctAnswer: "calle",
            },
          ],
        },
      ],
    },
    {
      id: 5,
      title: "Unit 5: Advanced Proficiency",
      description: "Discuss professional topics, express thoughts on global environment and future trends.",
      lessons: [
        {
          id: "business-es",
          title: "Business & Work",
          description: "Talk about company life, meetings, and project details in Spanish.",
          xpWorth: 45,
          icon: "Briefcase",
          vocabulary: [
            { word: "Company", translation: "La empresa", pronunciation: "lah em-PREH-sah", example: "Trabajo en una gran empresa tecnológica." },
            { word: "Meeting", translation: "La reunión", pronunciation: "lah re-oo-NYOHN", example: "La reunión de hoy es muy importante." },
            { word: "Project", translation: "El proyecto", pronunciation: "el pro-YEK-toh", example: "Estamos lanzando un nuevo proyecto." }
          ],
          questions: [
            {
              id: "es-adv1",
              type: "multiple-choice",
              questionText: "How do you say 'Company' in Spanish?",
              options: ["La empresa", "La reunión", "El proyecto", "El trabajo"],
              correctAnswer: "La empresa",
            },
            {
              id: "es-adv2",
              type: "match",
              questionText: "Match advanced business vocabulary:",
              pairs: [
                { word: "Company", translation: "La empresa" },
                { word: "Meeting", translation: "La reunión" },
                { word: "Project", translation: "El proyecto" },
              ],
            },
            {
              id: "es-adv3",
              type: "fill-blank",
              questionText: "Complete: Mañana tengo una _____ (meeting) muy importante.",
              options: ["reunión", "empresa", "proyecto", "oficina"],
              correctAnswer: "reunión",
            },
          ],
        },
        {
          id: "environment-es",
          title: "Environment & Climate",
          description: "Formulate opinions about nature, climate, and modern recycling procedures.",
          xpWorth: 45,
          icon: "Leaf",
          vocabulary: [
            { word: "Nature", translation: "La naturaleza", pronunciation: "lah nah-too-rah-LEH-zah", example: "Debemos proteger la naturaleza." },
            { word: "Climate", translation: "El clima", pronunciation: "el KLEE-mah", example: "El clima de la Tierra está cambiando." },
            { word: "Recycling", translation: "El reciclaje", pronunciation: "el re-see-KLAH-heh", example: "El reciclaje ayuda a reducir la basura." }
          ],
          questions: [
            {
              id: "es-env1",
              type: "multiple-choice",
              questionText: "What does 'El reciclaje' stand for?",
              options: ["The recycling", "The climate", "The environment", "The garbage"],
              correctAnswer: "The recycling",
            },
            {
              id: "es-env2",
              type: "match",
              questionText: "Match ecological vocabulary:",
              pairs: [
                { word: "Nature", translation: "La naturaleza" },
                { word: "Climate", translation: "El clima" },
                { word: "Recycling", translation: "El reciclaje" },
              ],
            },
            {
              id: "es-env3",
              type: "fill-blank",
              questionText: "Complete: El _____ (climate) global es un tema de debate internacional.",
              options: ["clima", "reciclaje", "naturaleza", "mundo"],
              correctAnswer: "clima",
            },
          ],
        },
      ],
    },
    {
      id: 6,
      title: "Unit 6: Sentence Construction",
      description: "Master full sentence construction by integrating greetings, numbers, foods, hobbies, business, and environmental terms.",
      lessons: [
        {
          id: "sentences-basic-es",
          title: "Everyday Sentences",
          description: "Construct fundamental phrases using greetings, family, travel and basic vocabulary.",
          xpWorth: 50,
          icon: "Languages",
          vocabulary: [
            { word: "Hello, where is the family restaurant?", translation: "Hola, ¿dónde está el restaurante familiar?", pronunciation: "OH-lah, dohn-deh ess-tah el ress-tow-rahn-teh fah-mee-lyar", example: "Hola, ¿dónde está el restaurante familiar? Queremos cenar." },
            { word: "Three red apples, please.", translation: "Tres manzanas rojas, por favor.", pronunciation: "trehs mahn-zah-nahs roh-has por fah-vor", example: "Hola, tres manzanas rojas, por favor." },
            { word: "I would like to travel with a friend.", translation: "Me gustaría viajar con un amigo.", pronunciation: "meh goos-tah-ree-ah byah-har kohn oon ah-mee-goh", example: "Me gustaría viajar de vacaciones con un amigo." }
          ],
          questions: [
            {
              id: "es-sent1",
              type: "multiple-choice",
              questionText: "How do you translate 'Three red apples, please' to Spanish?",
              options: [
                "Tres manzanas rojas, por favor.",
                "Dos manzanas verdes, gracias.",
                "Cinco manzanas amarillas, por favor.",
                "Hola, ¿dónde está mi familia?"
              ],
              correctAnswer: "Tres manzanas rojas, por favor.",
            },
            {
              id: "es-sent2",
              type: "match",
              questionText: "Match the English sentences to their Spanish counterparts:",
              pairs: [
                { word: "Three red apples, please.", translation: "Tres manzanas rojas, por favor." },
                { word: "Where is the restaurant?", translation: "¿Dónde está el restaurante?" },
                { word: "I would like to travel.", translation: "Me gustaría viajar." },
              ],
            },
            {
              id: "es-sent3",
              type: "fill-blank",
              questionText: "Complete the master sentence for: 'Hello, where is...' -> Hola, ¿_____ está el restaurante familiar?",
              options: ["dónde", "cómo", "hola", "quién"],
              correctAnswer: "dónde",
            },
          ],
        },
        {
          id: "sentences-adv-es",
          title: "Advanced Construction",
          description: "Build advanced compound sentences addressing hobbies, company projects, and our climate concerns.",
          xpWorth: 50,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "My hobby is protecting nature.", translation: "Mi pasatiempo es proteger la naturaleza.", pronunciation: "mee pah-sah-tyem-poh ess pro-teh-her lah nah-too-rah-leh-zah", example: "Mi pasatiempo es proteger la naturaleza mediante el reciclaje." },
            { word: "I work on projects at the company.", translation: "Trabajo en proyectos en la empresa.", pronunciation: "trah-bah-hoh en pro-yek-tohs en lah em-preh-sah", example: "Hoy trabajo en proyectos clave en la empresa." },
            { word: "The climate is changing, so we must act.", translation: "El clima está cambiando, así que debemos actuar.", pronunciation: "el klee-mah ess-tah chahm-byahn-doh, ah-see keh deh-beh-mohs ak-toore-ar", example: "El clima está cambiando rápidamente, así que debemos actuar ya." }
          ],
          questions: [
            {
              id: "es-sent4",
              type: "multiple-choice",
              questionText: "Translate: 'My hobby is protecting nature.'",
              options: [
                "Mi pasatiempo es proteger la naturaleza.",
                "Trabajo en la empresa nacional.",
                "El clima está cambiando rápidamente.",
                "Me gusta comprar manzanas amarillas."
              ],
              correctAnswer: "Mi pasatiempo es proteger la naturaleza.",
            },
            {
              id: "es-sent5",
              type: "match",
              questionText: "Match advanced phrases:",
              pairs: [
                { word: "The company project", translation: "El proyecto de la empresa" },
                { word: "Protecting the climate", translation: "Proteger el clima" },
                { word: "Recycling is my hobby", translation: "El reciclaje es mi pasatiempo" },
              ],
            },
            {
              id: "es-sent6",
              type: "fill-blank",
              questionText: "Complete the sentence: 'Trabajo en _____ (projects) en la empresa.'",
              options: ["proyectos", "climas", "amigos", "calles"],
              correctAnswer: "proyectos",
            },
          ],
        },
      ],
    },
  ],
  french: [
    {
      id: 1,
      title: "Unit 1: Essentials",
      description: "Master basic greetings, count to 5, and name colors in French.",
      lessons: [
        {
          id: "greetings",
          title: "Greetings",
          description: "Learn crucial words like Bonjour, Merci, and Au revoir.",
          xpWorth: 20,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "Hello", translation: "Bonjour", pronunciation: "bohn-ZHOOR", example: "Bonjour ! Comment ça va ?" },
            { word: "Goodbye", translation: "Au revoir", pronunciation: "oh r'VWAR", example: "Au revoir, monsieur." },
            { word: "Thank you", translation: "Merci", pronunciation: "MAIR-see", example: "Merci beaucoup !" },
            { word: "Please", translation: "S'il vous plaît", pronunciation: "seel voo PLEH", example: "Un café, s'il vous plaît." },
          ],
          questions: [
            {
              id: "fr-g1",
              type: "multiple-choice",
              questionText: "How do you say 'Hello' in French?",
              options: ["Au revoir", "Merci", "Bonjour", "S'il vous plaît"],
              correctAnswer: "Bonjour",
            },
            {
              id: "fr-g2",
              type: "match",
              questionText: "Match the words:",
              pairs: [
                { word: "Goodbye", translation: "Au revoir" },
                { word: "Thank you", translation: "Merci" },
                { word: "Please", translation: "S'il vous plaît" },
              ],
            },
            {
              id: "fr-g3",
              type: "fill-blank",
              questionText: "Complete: _____ (Hello) ! Comment ça va ?",
              options: ["Merci", "Bonjour", "Au revoir", "Oui"],
              correctAnswer: "Bonjour",
            },
          ],
        },
        {
          id: "numbers",
          title: "Numbers 1-5",
          description: "Count smoothly from un to cinq.",
          xpWorth: 20,
          icon: "Binary",
          vocabulary: [
            { word: "One", translation: "Un", pronunciation: "uh", example: "J'ai un livre." },
            { word: "Two", translation: "Deux", pronunciation: "duh", example: "Deux tickets, s'il vous plaît." },
            { word: "Three", translation: "Trois", pronunciation: "trwah", example: "Trois pommes rouges." },
            { word: "Four", translation: "Quatre", pronunciation: "KATR", example: "Quatre saisons." },
            { word: "Five", translation: "Cinq", pronunciation: "sank", example: "Cinq euros." },
          ],
          questions: [
            {
              id: "fr-n1",
              type: "multiple-choice",
              questionText: "What is 'Trois' in English?",
              options: ["Two", "Three", "Four", "Five"],
              correctAnswer: "Three",
            },
            {
              id: "fr-n2",
              type: "match",
              questionText: "Match French numbers:",
              pairs: [
                { word: "One", translation: "Un" },
                { word: "Four", translation: "Quatre" },
                { word: "Five", translation: "Cinq" },
              ],
            },
            {
              id: "fr-n3",
              type: "fill-blank",
              questionText: "Complete: Un, Deux, _____, Quatre",
              options: ["Trois", "Cinq", "Dix", "Huit"],
              correctAnswer: "Trois",
            },
          ],
        },
        {
          id: "colors",
          title: "Colors",
          description: "Name descriptions like Rouge, Bleu, and Jaune.",
          xpWorth: 20,
          icon: "Palette",
          vocabulary: [
            { word: "Red", translation: "Rouge", pronunciation: "roozh", example: "Une rose rouge." },
            { word: "Blue", translation: "Bleu", pronunciation: "bluh", example: "Le ciel bleu." },
            { word: "Green", translation: "Vert", pronunciation: "vair", example: "Un arbre vert." },
            { word: "Yellow", translation: "Jaune", pronunciation: "zhohn", example: "Le soleil jaune." },
            { word: "White", translation: "Blanc", pronunciation: "blah-nah", example: "La neige blanche." },
          ],
          questions: [
            {
              id: "fr-c1",
              type: "multiple-choice",
              questionText: "What color is 'Bleu'?",
              options: ["Red", "Blue", "Green", "White"],
              correctAnswer: "Blue",
            },
            {
              id: "fr-c2",
              type: "match",
              questionText: "Match French colors:",
              pairs: [
                { word: "Red", translation: "Rouge" },
                { word: "Green", translation: "Vert" },
                { word: "Yellow", translation: "Jaune" },
              ],
            },
            {
              id: "fr-c3",
              type: "fill-blank",
              questionText: "Complete: La neige est _____ (white).",
              options: ["rouge", "blanc", "jaune", "bleu"],
              correctAnswer: "blanc",
            },
          ],
        },
      ],
    },
    {
      id: 2,
      title: "Unit 2: Daily Life",
      description: "Discuss common French foods, introduce family members, and prep for travel.",
      lessons: [
        {
          id: "food",
          title: "Food",
          description: "Talk about bread, apples, water, wine and cheese.",
          xpWorth: 25,
          icon: "GlassWater",
          vocabulary: [
            { word: "Bread", translation: "Le pain", pronunciation: "le pan", example: "Du pain frais de la boulangerie." },
            { word: "Water", translation: "L'eau", pronunciation: "loh", example: "Un verre d'eau de source." },
            { word: "Milk", translation: "Le lait", pronunciation: "le leh", example: "Boire du lait le matin." },
            { word: "Apple", translation: "La pomme", pronunciation: "la puhm", example: "Manger une pomme verte." },
          ],
          questions: [
            {
              id: "fr-f1",
              type: "multiple-choice",
              questionText: "What is 'Pain' in English?",
              options: ["Apple", "Water", "Cheese", "Bread"],
              correctAnswer: "Bread",
            },
            {
              id: "fr-f2",
              type: "match",
              questionText: "Match foods:",
              pairs: [
                { word: "Apple", translation: "Pomme" },
                { word: "Water", translation: "Eau" },
                { word: "Milk", translation: "Lait" },
              ],
            },
            {
              id: "fr-f3",
              type: "fill-blank",
              questionText: "Complete: Je mange du _____ (bread).",
              options: ["pain", "eau", "pomme", "lait"],
              correctAnswer: "pain",
            },
          ],
        },
        {
          id: "family",
          title: "Family",
          description: "Speak about Père, Mère, Frère, and Sœur.",
          xpWorth: 25,
          icon: "Users",
          vocabulary: [
            { word: "Father", translation: "Le père", pronunciation: "le pair", example: "Mon père est grand." },
            { word: "Mother", translation: "La mère", pronunciation: "la mair", example: "Ma mère aime lire." },
            { word: "Brother", translation: "Le frère", pronunciation: "le frair", example: "J'ai un frère cadet." },
            { word: "Sister", translation: "La sœur", pronunciation: "la sur", example: "Ma sœur habite à Paris." },
          ],
          questions: [
            {
              id: "fr-fml1",
              type: "multiple-choice",
              questionText: "What is 'Sœur' in English?",
              options: ["Mother", "Brother", "Sister", "Family"],
              correctAnswer: "Sister",
            },
            {
              id: "fr-fml2",
              type: "match",
              questionText: "Match family members:",
              pairs: [
                { word: "Father", translation: "Père" },
                { word: "Mother", translation: "Mère" },
                { word: "Brother", translation: "Frère" },
              ],
            },
            {
              id: "fr-fml3",
              type: "fill-blank",
              questionText: "Complete: Mon _____ (father) est médecin.",
              options: ["père", "mère", "frère", "sœur"],
              correctAnswer: "père",
            },
          ],
        },
        {
          id: "travel",
          title: "Travel",
          description: "Learn terms for trains, tickets, stations, and suitcases.",
          xpWorth: 25,
          icon: "Compass",
          vocabulary: [
            { word: "Station", translation: "La gare", pronunciation: "la gahr", example: "Rendez-vous à la gare." },
            { word: "Ticket", translation: "Le billet", pronunciation: "le bee-yeh", example: "Acheter un billet de train." },
            { word: "Suitcase", translation: "La valise", pronunciation: "la vah-leez", example: "Ma valise est trop lourde !" },
            { word: "Hotel", translation: "L'hôtel", pronunciation: "loh-tel", example: "Nous logeons dans un hôtel charmant." },
          ],
          questions: [
            {
              id: "fr-t1",
              type: "multiple-choice",
              questionText: "How do you say 'Train Station' in French?",
              options: ["Hôtel", "Valise", "Gare", "Aéroport"],
              correctAnswer: "Gare",
            },
            {
              id: "fr-t2",
              type: "match",
              questionText: "Match travel terms:",
              pairs: [
                { word: "Ticket", translation: "Billet" },
                { word: "Suitcase", translation: "Valise" },
                { word: "Airport", translation: "Aéroport" },
              ],
            },
            {
              id: "fr-t3",
              type: "fill-blank",
              questionText: "Complete: J'ai perdu ma _____ (suitcase).",
              options: ["billet", "valise", "gare", "hôtel"],
              correctAnswer: "valise",
            },
          ],
        },
      ],
    },
    {
      id: 3,
      title: "Unit 3: Integration",
      description: "Learn French currency dialog, practical conversation, and appreciate traditional culture.",
      lessons: [
        {
          id: "shopping",
          title: "Shopping",
          description: "Terms for buying, shops, money, cheap, and expensive.",
          xpWorth: 30,
          icon: "ShoppingBag",
          vocabulary: [
            { word: "Money", translation: "L'argent", pronunciation: "lar-zhan", example: "L'argent ne fait pas le bonheur." },
            { word: "Price", translation: "Le prix", pronunciation: "le pree", example: "Le prix est affiché ici." },
            { word: "Expensive", translation: "Cher", pronunciation: "shair", example: "Ce dîner est très cher." },
            { word: "Store", translation: "Le magasin", pronunciation: "le mah-gah-zan", example: "Le magasin est fermé le dimanche." },
          ],
          questions: [
            {
              id: "fr-s1",
              type: "multiple-choice",
              questionText: "What does 'Cher' describe?",
              options: ["Cheap", "Expensive", "New", "Old"],
              correctAnswer: "Expensive",
            },
            {
              id: "fr-s2",
              type: "match",
              questionText: "Match commerce terms:",
              pairs: [
                { word: "Money", translation: "Argent" },
                { word: "Price", translation: "Prix" },
                { word: "Store", translation: "Magasin" },
              ],
            },
            {
              id: "fr-s3",
              type: "fill-blank",
              questionText: "Complete: Quel est le _____ (price) ?",
              options: ["argent", "prix", "magasin", "cher"],
              correctAnswer: "prix",
            },
          ],
        },
        {
          id: "conversations",
          title: "Daily Conversations",
          description: "Polite expressions: Excusez-moi, Oui, Non, Où est.",
          xpWorth: 30,
          icon: "Languages",
          vocabulary: [
            { word: "Excuse me", translation: "Excusez-moi", pronunciation: "ex-kew-zay mwah", example: "Excusez-moi, où est la tour ?" },
            { word: "Yes", translation: "Oui", pronunciation: "wee", example: "Oui, je comprends." },
            { word: "No", translation: "Non", pronunciation: "noh", example: "Non, je ne sais pas." },
            { word: "Where is", translation: "Où est", pronunciation: "oo eh", example: "Où est la station de métro ?" },
          ],
          questions: [
            {
              id: "fr-conv1",
              type: "multiple-choice",
              questionText: "What is 'Excusez-moi'?",
              options: ["Thank you", "Excuse me", "Please", "Goodbye"],
              correctAnswer: "Excuse me",
            },
            {
              id: "fr-conv2",
              type: "match",
              questionText: "Match daily replies:",
              pairs: [
                { word: "Yes", translation: "Oui" },
                { word: "No", translation: "Non" },
                { word: "Where is", translation: "Où est" },
              ],
            },
            {
              id: "fr-conv3",
              type: "fill-blank",
              questionText: "Complete: _____, où est le métro ? (Excuse me)",
              options: ["Oui", "Non", "Excusez-moi", "Merci"],
              correctAnswer: "Excusez-moi",
            },
          ],
        },
        {
          id: "culture",
          title: "Culture",
          description: "Discuss French art, festivals, history, and music.",
          xpWorth: 30,
          icon: "CalendarDays",
          vocabulary: [
            { word: "Music", translation: "La musique", pronunciation: "la mew-zeek", example: "J'écoute de la musique classique." },
            { word: "Art", translation: "L'art", pronunciation: "lar", example: "Paris est la capitale de l'art." },
            { word: "History", translation: "L'histoire", pronunciation: "lees-twar", example: "L'histoire de France est riche." },
            { word: "Festival", translation: "Le festival", pronunciation: "le fes-tee-vahl", example: "Un grand festival de cinéma." },
          ],
          questions: [
            {
              id: "fr-clt1",
              type: "multiple-choice",
              questionText: "What is 'Musique'?",
              options: ["Art", "Dance", "Music", "Museum"],
              correctAnswer: "Music",
            },
            {
              id: "fr-clt2",
              type: "match",
              questionText: "Match culture elements:",
              pairs: [
                { word: "Art", translation: "Art" },
                { word: "History", translation: "Histoire" },
                { word: "Festival", translation: "Festival" },
              ],
            },
            {
              id: "fr-clt3",
              type: "fill-blank",
              questionText: "Complete: J'étudie l'_____ (history) de France.",
              options: ["art", "histoire", "musique", "danse"],
              correctAnswer: "histoire",
            },
          ],
        },
      ],
    },
    {
      id: 4,
      title: "Unit 4: Social & Places",
      description: "Discuss free time activities, meeting friends, and navigating neighborhood stores in French.",
      lessons: [
        {
          id: "hobbies",
          title: "Hobbies",
          description: "Learn translation of popular leisure terms like sports and cinema.",
          xpWorth: 35,
          icon: "Sparkles",
          vocabulary: [
            { word: "Book", translation: "Le livre", pronunciation: "le lee-v'r", example: "Ce livre est passionnant." },
            { word: "To run", translation: "Courir", pronunciation: "koo-reer", example: "Je cours tous les samedis." },
            { word: "To read", translation: "Lire", pronunciation: "leer", example: "J'aime lire au coin du feu." },
            { word: "Sports", translation: "Le sport", pronunciation: "le spor", example: "Le football est un sport populaire." },
            { word: "Cinema", translation: "Le cinéma", pronunciation: "le see-nay-mah", example: "Aller au cinéma avec des amis." },
          ],
          questions: [
            {
              id: "fr-h1",
              type: "multiple-choice",
              questionText: "What does 'Lire' mean?",
              options: ["To run", "To write", "To read", "To jump"],
              correctAnswer: "To read",
            },
            {
              id: "fr-h2",
              type: "match",
              questionText: "Match French hobbies:",
              pairs: [
                { word: "Book", translation: "Livre" },
                { word: "To run", translation: "Courir" },
                { word: "Sports", translation: "Sport" },
              ],
            },
            {
              id: "fr-h3",
              type: "fill-blank",
              questionText: "Complete: Hier, je suis allé au _____ (cinema).",
              options: ["livre", "sport", "cinéma", "courir"],
              correctAnswer: "cinéma",
            },
          ],
        },
        {
          id: "town",
          title: "Places in Town",
          description: "Explore neighborhood parks, cozy restaurants, and street travel.",
          xpWorth: 35,
          icon: "MapPin",
          vocabulary: [
            { word: "Park", translation: "Le parc", pronunciation: "le park", example: "Les enfants s'amusent au parc." },
            { word: "Restaurant", translation: "Le restaurant", pronunciation: "le res-toh-rahn", example: "Un excellent repas au restaurant." },
            { word: "Store", translation: "La boutique", pronunciation: "la boo-teek", example: "Une boutique de souvenirs." },
            { word: "Street", translation: "La rue", pronunciation: "la rew", example: "Traverser la rue piétonne." },
            { word: "Friend", translation: "L'ami", pronunciation: "lah-mee", example: "Mon ami d'enfance m'aide." },
          ],
          questions: [
            {
              id: "fr-tow1",
              type: "multiple-choice",
              questionText: "What is 'Restaurant' in French?",
              options: ["Le parc", "Le restaurant", "La boutique", "La rue"],
              correctAnswer: "Le restaurant",
            },
            {
              id: "fr-tow2",
              type: "match",
              questionText: "Match town locations:",
              pairs: [
                { word: "Park", translation: "Parc" },
                { word: "Store", translation: "Boutique" },
                { word: "Friend", translation: "Lami" },
              ],
            },
            {
              id: "fr-tow3",
              type: "fill-blank",
              questionText: "Complete: J'habite dans cette _____ (street).",
              options: ["parc", "boutique", "rue", "restaurant"],
              correctAnswer: "rue",
            },
          ],
        },
      ],
    },
    {
      id: 5,
      title: "Unit 5: Advanced Proficiency",
      description: "Discuss complex professional careers, global environments, and conceptual future plans.",
      lessons: [
        {
          id: "business-fr",
          title: "Professional Life",
          description: "Learn advanced workplace, corporate, and meeting terminology in French.",
          xpWorth: 45,
          icon: "Briefcase",
          vocabulary: [
            { word: "Company", translation: "L'entreprise", pronunciation: "lahn-tre-preez", example: "L'entreprise recrute de talents." },
            { word: "Meeting", translation: "La réunion", pronunciation: "la ray-oo-nee-ohn", example: "La réunion commence à dix heures." },
            { word: "Success", translation: "Le succès", pronunciation: "le sewk-seh", example: "Ce projet est un grand succès." }
          ],
          questions: [
            {
              id: "fr-adv1",
              type: "multiple-choice",
              questionText: "What does 'L'entreprise' mean?",
              options: ["The company", "The meeting", "The success", "The office"],
              correctAnswer: "The company",
            },
            {
              id: "fr-adv2",
              type: "match",
              questionText: "Match professional terms in French:",
              pairs: [
                { word: "Company", translation: "L'entreprise" },
                { word: "Meeting", translation: "La réunion" },
                { word: "Success", translation: "Le succès" },
              ],
            },
            {
              id: "fr-adv3",
              type: "fill-blank",
              questionText: "Complete: J'assiste à une _____ (meeting) d'équipe importante.",
              options: ["réunion", "entreprise", "succès", "bureau"],
              correctAnswer: "réunion",
            },
          ],
        },
        {
          id: "global-fr",
          title: "Global Issues",
          description: "Engage in discussions about the environment, planets, and future choice making.",
          xpWorth: 45,
          icon: "Sparkles",
          vocabulary: [
            { word: "Environment", translation: "L'environnement", pronunciation: "lahn-vee-rohn-mahn", example: "Protéger l'environnement est crucial." },
            { word: "Planet", translation: "La planète", pronunciation: "la-pla-net", example: "Sauvons notre belle planète." },
            { word: "Future", translation: "L'avenir", pronunciation: "lahv-neer", example: "L'avenir dépend de nos choix." }
          ],
          questions: [
            {
              id: "fr-glob1",
              type: "multiple-choice",
              questionText: "Which French word means 'Future'?",
              options: ["L'avenir", "L'environnement", "La planète", "Le passé"],
              correctAnswer: "L'avenir",
            },
            {
              id: "fr-glob2",
              type: "match",
              questionText: "Match French conceptual terms:",
              pairs: [
                { word: "Environment", translation: "L'environnement" },
                { word: "Planet", translation: "La planète" },
                { word: "Future", translation: "L'avenir" },
              ],
            },
            {
              id: "fr-glob3",
              type: "fill-blank",
              questionText: "Complete: Chacun doit protéger la _____ (planet) commune.",
              options: ["planète", "avenir", "environnement", "univers"],
              correctAnswer: "planète",
            },
          ],
        },
      ],
    },
    {
      id: 6,
      title: "Unit 6: Sentence Construction",
      description: "Master full sentence construction by integrating greetings, numbers, family, hobbies, business, and environmental terms.",
      lessons: [
        {
          id: "sentences-basic-fr",
          title: "Everyday Sentences",
          description: "Construct practical phrases using greetings, family, travel and basic vocabulary.",
          xpWorth: 50,
          icon: "Languages",
          vocabulary: [
            { word: "Hello, where is the family hotel?", translation: "Bonjour, où est l'hôtel familial ?", pronunciation: "bohn-zhoor, oo eh l'oh-tel fah-mee-lyahl", example: "Bonjour, où est l'hôtel familial s'il vous plaît ?" },
            { word: "Three croissants and a coffee, please.", translation: "Trois croissants et un café, s'il vous plaît.", pronunciation: "trwah krwah-sahn ay un kah-fay, seel voo play", example: "Bonjour, trois croissants et un café, s'il vous plaît." },
            { word: "I would like to travel with my brother.", translation: "Je voudrais voyager avec mon frère.", pronunciation: "zhuh voo-dreh vwah-yah-zhay ah-vek mohn frair", example: "Cette année, je voudrais voyager avec mon frère." }
          ],
          questions: [
            {
              id: "fr-sent1",
              type: "multiple-choice",
              questionText: "How do you say 'Three croissants and a coffee, please' in French?",
              options: [
                "Trois croissants et un café, s'il vous plaît.",
                "Deux pains et une eau, s'il vous plaît.",
                "Bonjour, où est la gare ?",
                "J'achète cinq valises rouges."
              ],
              correctAnswer: "Trois croissants et un café, s'il vous plaît.",
            },
            {
              id: "fr-sent2",
              type: "match",
              questionText: "Match the English sentences with their French equivalents:",
              pairs: [
                { word: "Three croissants and a coffee, please.", translation: "Trois croissants et un café, s'il vous plaît." },
                { word: "Where is the hotel?", translation: "Où est l'hôtel ?" },
                { word: "I would like to travel with my brother.", translation: "Je voudrais voyager avec mon frère." },
              ],
            },
            {
              id: "fr-sent3",
              type: "fill-blank",
              questionText: "Complete: 'Bonjour, _____ (where) est la gare s'il vous plaît ?'",
              options: ["où", "comment", "merci", "qui"],
              correctAnswer: "où",
            },
          ],
        },
        {
          id: "sentences-adv-fr",
          title: "Advanced Construction",
          description: "Build advanced sentences addressing company meetings, hobbies, and saving our planet's future.",
          xpWorth: 50,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "My hobby is protecting the planet.", translation: "Mon loisir est de protéger la planète.", pronunciation: "mohn lwah-zeer eh duh pro-tay-zhay lah plah-net", example: "Mon loisir est de protéger la planète et de recycler." },
            { word: "I have an important meeting at the company.", translation: "J'ai une réunion importante dans l'entreprise.", pronunciation: "zhay oon ray-oo-nyohn am-por-tahnt dahn lahn-truh-preez", example: "Aujourd'hui, j'ai une réunion importante dans l'entreprise." },
            { word: "The future depends on protecting the environment.", translation: "L'avenir dépend de la protection de l'environnement.", pronunciation: "lahv-neer day-pahn duh lah pro-tek-syohn duh lahn-vee-rohn-mahn", example: "L'avenir dépend de la protection de l'environnement global." }
          ],
          questions: [
            {
              id: "fr-sent4",
              type: "multiple-choice",
              questionText: "How do you translate 'My hobby is protecting the planet.' in French?",
              options: [
                "Mon loisir est de protéger la planète.",
                "J'ai une réunion importante aujourd'hui.",
                "L'avenir dépend de notre projet.",
                "J'achète trois croissants rouges."
              ],
              correctAnswer: "Mon loisir est de protéger la planète.",
            },
            {
              id: "fr-sent5",
              type: "match",
              questionText: "Match the advanced French phrases:",
              pairs: [
                { word: "Protecting the planet", translation: "Protéger la planète" },
                { word: "Our future project", translation: "Notre projet d'avenir" },
                { word: "The company meeting", translation: "La réunion d'entreprise" },
              ],
            },
            {
              id: "fr-sent6",
              type: "fill-blank",
              questionText: "Complete: J'ai un projet pour l'_____ (future).",
              options: ["avenir", "planète", "loisir", "magasin"],
              correctAnswer: "avenir",
            },
          ],
        },
      ],
    },
  ],
  japanese: [
    {
      id: 1,
      title: "Unit 1: Essentials",
      description: "Discover pronunciation of basic greetings, numbers up to 5, and color vocabulary in Japanese.",
      lessons: [
        {
          id: "greetings",
          title: "Greetings",
          description: "Start with Hello (Konnichiwa), Thank you (Arigatou), and Goodbye (Sayonara).",
          xpWorth: 20,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "Hello", translation: "Konnichiwa", pronunciation: "kohn-nee-chee-wah", example: "こんにちは！お元気ですか？" },
            { word: "Goodbye", translation: "Sayonara", pronunciation: "sah-yoh-nah-rah", example: "さようなら、また明日。" },
            { word: "Thank you", translation: "Arigatou", pronunciation: "ah-ree-gah-toh", example: "ありがとう！本当に助かりました。" },
            { word: "Please", translation: "Onegashimasu", pronunciation: "oh-neh-gahy-shee-mahs", example: "お茶をお願いします。" },
          ],
          questions: [
            {
              id: "jp-g1",
              type: "multiple-choice",
              questionText: "How do you say 'Hello' in Japanese?",
              options: ["Sayonara", "Konnichiwa", "Arigatou", "Sumimasen"],
              correctAnswer: "Konnichiwa",
            },
            {
              id: "jp-g2",
              type: "match",
              questionText: "Match the romanized greetings with English:",
              pairs: [
                { word: "Goodbye", translation: "Sayonara" },
                { word: "Thank you", translation: "Arigatou" },
                { word: "Please", translation: "Onegashimasu" },
              ],
            },
            {
              id: "jp-g3",
              type: "fill-blank",
              questionText: "Complete the thank you remark: '_____ gozaimasu'.",
              options: ["Konnichiwa", "Arigatou", "Sayonara", "Hai"],
              correctAnswer: "Arigatou",
            },
          ],
        },
        {
          id: "numbers",
          title: "Numbers 1-5",
          description: "Count from Ichi to Go with interactive exercises.",
          xpWorth: 20,
          icon: "Binary",
          vocabulary: [
            { word: "One", translation: "Ichi", pronunciation: "ee-chee", example: "りんごが一個（いっこ）あります。" },
            { word: "Two", translation: "Ni", pronunciation: "nee", example: "二人（ふたり）でいきましょう。" },
            { word: "Three", translation: "San", pronunciation: "sahn", example: "三時（さんじ）におやつを食べます。" },
            { word: "Four", translation: "Yon", pronunciation: "yohn", example: "四つ（よっつ）の角（かど）。" },
            { word: "Five", translation: "Go", pronunciation: "goh", example: "五分（ごふん）待ってください。" },
          ],
          questions: [
            {
              id: "jp-n1",
              type: "multiple-choice",
              questionText: "What is 'San' in English?",
              options: ["One", "Two", "Three", "Four"],
              correctAnswer: "Three",
            },
            {
              id: "jp-n2",
              type: "match",
              questionText: "Match Japanese numbers:",
              pairs: [
                { word: "One", translation: "Ichi" },
                { word: "Four", translation: "Yon" },
                { word: "Five", translation: "Go" },
              ],
            },
            {
              id: "jp-n3",
              type: "fill-blank",
              questionText: "Complete the count: Ichi, Ni, San, _____, Go",
              options: ["Yon", "Roku", "Nana", "Hachi"],
              correctAnswer: "Yon",
            },
          ],
        },
        {
          id: "colors",
          title: "Colors",
          description: "Learn words like Aka, Ao, and Midori.",
          xpWorth: 20,
          icon: "Palette",
          vocabulary: [
            { word: "Red", translation: "Aka", pronunciation: "ah-kah", example: "赤いチューリップ。" },
            { word: "Blue", translation: "Ao", pronunciation: "ah-oh", example: "青い空が綺麗です。" },
            { word: "Green", translation: "Midori", pronunciation: "mee-doh-ree", example: "緑の多い公園。" },
            { word: "White", translation: "Shiro", pronunciation: "shee-roh", example: "白い雲が浮かんでいます。" },
          ],
          questions: [
            {
              id: "jp-c1",
              type: "multiple-choice",
              questionText: "Which word means 'Blue' in Japanese?",
              options: ["Aka", "Ao", "Midori", "Shiro"],
              correctAnswer: "Ao",
            },
            {
              id: "jp-c2",
              type: "match",
              questionText: "Match the colors:",
              pairs: [
                { word: "Red", translation: "Aka" },
                { word: "Green", translation: "Midori" },
                { word: "White", translation: "Shiro" },
              ],
            },
            {
              id: "jp-c3",
              type: "fill-blank",
              questionText: "Complete: This flower is red. Kono hana wa _____ (aka) desu.",
              options: ["ao", "aka", "shiro", "midori"],
              correctAnswer: "aka",
            },
          ],
        },
      ],
    },
    {
      id: 2,
      title: "Unit 2: Daily Life",
      description: "Order water and bread, introduce father and mother, and memorize travel terms.",
      lessons: [
        {
          id: "food",
          title: "Food",
          description: "Vocabulary for water (Mizu), bread (Pan), and milk (Gyunyu).",
          xpWorth: 25,
          icon: "GlassWater",
          vocabulary: [
            { word: "Water", translation: "Mizu", pronunciation: "mee-zoo", example: "冷たい水を一杯ください。" },
            { word: "Bread", translation: "Pan", pronunciation: "pahn", example: "朝食に美味しいパンを焼きました。" },
            { word: "Milk", translation: "Gyunyu", pronunciation: "gyoo-nyoo", example: "牛乳は体に良いです。" },
            { word: "Rice", translation: "Gohan", pronunciation: "goh-hahn", example: "温かいご飯を食べます。" },
          ],
          questions: [
            {
              id: "jp-f1",
              type: "multiple-choice",
              questionText: "What is 'Water' in Japanese?",
              options: ["Pan", "Mizu", "Gohan", "Gyunyu"],
              correctAnswer: "Mizu",
            },
            {
              id: "jp-f2",
              type: "match",
              questionText: "Match foods:",
              pairs: [
                { word: "Bread", translation: "Pan" },
                { word: "Milk", translation: "Gyunyu" },
                { word: "Rice", translation: "Gohan" },
              ],
            },
            {
              id: "jp-f3",
              type: "fill-blank",
              questionText: "Complete: Please give me water. _____ kudasai.",
              options: ["Mizu", "Pan", "Gohan", "Ocha"],
              correctAnswer: "Mizu",
            },
          ],
        },
        {
          id: "family",
          title: "Family",
          description: "Say Chichi (Father), Haha (Mother), and Kazoku (Family).",
          xpWorth: 25,
          icon: "Users",
          vocabulary: [
            { word: "Father", translation: "Chichi", pronunciation: "chee-chee", example: "私たちの父は野球が好きです。" },
            { word: "Mother", translation: "Haha", pronunciation: "hah-hah", example: "私の母は料理が得意です。" },
            { word: "Brother", translation: "Ani", pronunciation: "ah-nee", example: "兄は東京に住んでいます。" },
            { word: "Family", translation: "Kazoku", pronunciation: "kah-zoh-koo", example: "家族みんなで旅行をします。" },
          ],
          questions: [
            {
              id: "jp-fml1",
              type: "multiple-choice",
              questionText: "Who does 'Haha' refer to?",
              options: ["Father", "Mother", "Brother", "Sister"],
              correctAnswer: "Mother",
            },
            {
              id: "jp-fml2",
              type: "match",
              questionText: "Match family terms:",
              pairs: [
                { word: "Father", translation: "Chichi" },
                { word: "Brother", translation: "Ani" },
                { word: "Family", translation: "Kazoku" },
              ],
            },
            {
              id: "jp-fml3",
              type: "fill-blank",
              questionText: "Complete: My father is tall. _____ wa背が高い desu.",
              options: ["Chichi", "Haha", "Kazoku", "Ane"],
              correctAnswer: "Chichi",
            },
          ],
        },
        {
          id: "travel",
          title: "Travel",
          description: "Words for stations (Eki), hotels (Hoteru), and tickets (Kippu).",
          xpWorth: 25,
          icon: "Compass",
          vocabulary: [
            { word: "Station", translation: "Eki", pronunciation: "eh-kee", example: "東京駅で待ち合わせましょう。" },
            { word: "Ticket", translation: "Kippu", pronunciation: "keep-poo", example: "新幹線の切符を買いました。" },
            { word: "Hotel", translation: "Hoteru", pronunciation: "hoh-teh-roo", example: "駅近くのホテルを予約しました。" },
            { word: "Passport", translation: "Pasupooto", pronunciation: "pah-soo-poh-toh", example: "パスポートをお忘れなく。" },
          ],
          questions: [
            {
              id: "jp-t1",
              type: "multiple-choice",
              questionText: "What is 'Eki'?",
              options: ["Airport", "Hotel", "Station", "Ticket"],
              correctAnswer: "Station",
            },
            {
              id: "jp-t2",
              type: "match",
              questionText: "Match travel terms:",
              pairs: [
                { word: "Ticket", translation: "Kippu" },
                { word: "Hotel", translation: "Hoteru" },
                { word: "Passport", translation: "Pasupooto" },
              ],
            },
            {
              id: "jp-t3",
              type: "fill-blank",
              questionText: "Complete: Where is the station? _____ wa doko desu ka.",
              options: ["Eki", "Hoteru", "Kippu", "Kuukou"],
              correctAnswer: "Eki",
            },
          ],
        },
      ],
    },
    {
      id: 3,
      title: "Unit 3: Integration",
      description: "Examine shopping prices, master essential conversation cues, and study Japanese culture.",
      lessons: [
        {
          id: "shopping",
          title: "Shopping",
          description: "Terms for expensive (Takai), cheap (Yasui), and money (Okane).",
          xpWorth: 30,
          icon: "ShoppingBag",
          vocabulary: [
            { word: "Money", translation: "Okane", pronunciation: "oh-kah-neh", example: "お財布（さいふ）にお金がない。" },
            { word: "Cheap", translation: "Yasui", pronunciation: "yah-soo-ee", example: "このスーパーは野菜が安いです。" },
            { word: "Expensive", translation: "Takai", pronunciation: "tah-kah-ee", example: "この時計はとても高い。" },
            { word: "Price", translation: "Nedan", pronunciation: "neh-dahn", example: "商品の値段を確認します。" },
          ],
          questions: [
            {
              id: "jp-s1",
              type: "multiple-choice",
              questionText: "What does 'Takai' mean?",
              options: ["Cheap", "Expensive", "Beautiful", "Quick"],
              correctAnswer: "Expensive",
            },
            {
              id: "jp-s2",
              type: "match",
              questionText: "Match shopping terms:",
              pairs: [
                { word: "Money", translation: "Okane" },
                { word: "Cheap", translation: "Yasui" },
                { word: "Price", translation: "Nedan" },
              ],
            },
            {
              id: "jp-s3",
              type: "fill-blank",
              questionText: "Complete: This card is cheap. Kore wa _____ desu.",
              options: ["Takai", "Yasui", "Okane", "Nedan"],
              correctAnswer: "Yasui",
            },
          ],
        },
        {
          id: "conversations",
          title: "Daily Conversations",
          description: "Polite expressions: Sumimasen, Hai, iie, where is.",
          xpWorth: 30,
          icon: "Languages",
          vocabulary: [
            { word: "Excuse me", translation: "Sumimasen", pronunciation: "soo-mee-mah-sen", example: "すみません、通してください。" },
            { word: "Yes", translation: "Hai", pronunciation: "hahy", example: "はい、承知いたしました。" },
            { word: "No", translation: "Iie", pronunciation: "ee-eh", example: "いいえ、大丈夫です。" },
            { word: "Where is", translation: "Doko desu ka", pronunciation: "doh-koh deh-soo kah", example: "トイレはどこですか？" },
          ],
          questions: [
            {
              id: "jp-conv1",
              type: "multiple-choice",
              questionText: "How do you say 'Excuse me' in Japanese?",
              options: ["Hai", "Sumimasen", "Iie", "Arigatou"],
              correctAnswer: "Sumimasen",
            },
            {
              id: "jp-conv2",
              type: "match",
              questionText: "Match conversation keys:",
              pairs: [
                { word: "Yes", translation: "Hai" },
                { word: "No", translation: "Iie" },
                { word: "Where is", translation: "Doko desu ka" },
              ],
            },
            {
              id: "jp-conv3",
              type: "fill-blank",
              questionText: "Complete: _____, please! (Yes)",
              options: ["Hai", "Iie", "Sumimasen", "Ocha"],
              correctAnswer: "Hai",
            },
          ],
        },
        {
          id: "culture",
          title: "Culture",
          description: "Learn about tea (Ocha), cherry blossoms (Sakura), and kimono.",
          xpWorth: 30,
          icon: "CalendarDays",
          vocabulary: [
            { word: "Tea", translation: "Ocha", pronunciation: "oh-chah", example: "温かいお茶をどうぞ。" },
            { word: "Cherry Blossoms", translation: "Sakura", pronunciation: "sah-koo-rah", example: "春になると桜が咲きます。" },
            { word: "Festival", translation: "Matsuri", pronunciation: "mah-tsoo-ree", example: "日本の夏祭りは賑やかです。" },
          ],
          questions: [
            {
              id: "jp-clt1",
              type: "multiple-choice",
              questionText: "What are 'Sakura'?",
              options: ["Tea", "Gardens", "Cherry Blossoms", "Festivals"],
              correctAnswer: "Cherry Blossoms",
            },
            {
              id: "jp-clt2",
              type: "match",
              questionText: "Match cultural terms:",
              pairs: [
                { word: "Tea", translation: "Ocha" },
                { word: "Cherry Blossoms", translation: "Sakura" },
                { word: "Festival", translation: "Matsuri" },
              ],
            },
            {
              id: "jp-clt3",
              type: "fill-blank",
              questionText: "Complete: Would you like Japanese tea? _____ wa ikaga desu ka.",
              options: ["Sakura", "Ocha", "Matsuri", "Niwa"],
              correctAnswer: "Ocha",
            },
          ],
        },
      ],
    },
    {
      id: 4,
      title: "Unit 4: Social & Places",
      description: "Chat about hobbies, make fun weekend plans, and find key locations around town in Japanese.",
      lessons: [
        {
          id: "hobbies",
          title: "Hobbies",
          description: "Describe reading books, running outdoors, and sports in Japanese.",
          xpWorth: 35,
          icon: "Sparkles",
          vocabulary: [
            { word: "Book", translation: "Hon", pronunciation: "hohn", example: "図書館で本を借りました。" },
            { word: "To run", translation: "Hashiru", pronunciation: "hah-shee-roo", example: "朝早くから走るのが好きです。" },
            { word: "To read", translation: "Yomu", pronunciation: "yoh-moo", example: "小説を読むのが趣味です。" },
            { word: "Sports", translation: "Supootsu", pronunciation: "soo-poh-tsoo", example: "スポーツなら何でも得意です。" },
            { word: "Music", translation: "Ongaku", pronunciation: "ohn-gah-koo", example: "好きな音楽を聴いてリラックス。" },
          ],
          questions: [
            {
              id: "jp-h1",
              type: "multiple-choice",
              questionText: "What does 'Yomu' mean?",
              options: ["To write", "To read", "To run", "To listen"],
              correctAnswer: "To read",
            },
            {
              id: "jp-h2",
              type: "match",
              questionText: "Match hobbies terms:",
              pairs: [
                { word: "Book", translation: "Hon" },
                { word: "To run", translation: "Hashiru" },
                { word: "Sports", translation: "Supootsu" },
              ],
            },
            {
              id: "jp-h3",
              type: "fill-blank",
              questionText: "Complete: I listen to _____ (music). 私の趣味は _____（ongaku）を聴くこと。",
              options: ["Hon", "Yomu", "Ongaku", "Hashiru"],
              correctAnswer: "Ongaku",
            },
          ],
        },
        {
          id: "town",
          title: "Places in Town",
          description: "Learn neighborhood terms like parks, restaurants, bathrooms, and friends.",
          xpWorth: 35,
          icon: "MapPin",
          vocabulary: [
            { word: "Park", translation: "Kouen", pronunciation: "koh-ehn", example: "公園のベンチで一休み。" },
            { word: "Restaurant", translation: "Resutoran", pronunciation: "reh-soo-toh-rahn", example: "美味しいレストランを予約。" },
            { word: "Store", translation: "Mise", pronunciation: "mee-seh", example: "あの店には何でもあります。" },
            { word: "Bathroom", translation: "Toire", pronunciation: "toy-reh", example: "すみません、トイレはどこですか？" },
            { word: "Friend", translation: "Tomodachi", pronunciation: "toh-moh-dah-chee", example: "大切な友達に手紙を書く。" },
          ],
          questions: [
            {
              id: "jp-tow1",
              type: "multiple-choice",
              questionText: "What is the Japanese word for 'Park'?",
              options: ["Resutoran", "Mise", "Kouen", "Toire"],
              correctAnswer: "Kouen",
            },
            {
              id: "jp-tow2",
              type: "match",
              questionText: "Match locations:",
              pairs: [
                { word: "Restaurant", translation: "Resutoran" },
                { word: "Bathroom", translation: "Toire" },
                { word: "Friend", translation: "Tomodachi" },
              ],
            },
            {
              id: "jp-tow3",
              type: "fill-blank",
              questionText: "Complete: Find the store. あそこに _____ (mise) があります。",
              options: ["Kouen", "Resutoran", "Mise", "Tomodachi"],
              correctAnswer: "Mise",
            },
          ],
        },
      ],
    },
    {
      id: 5,
      title: "Unit 5: Advanced Proficiency",
      description: "Discuss complex professional situations, scientific technology, and Japanese cultural society.",
      lessons: [
        {
          id: "business-jp",
          title: "Business Japanese",
          description: "Talk with coworkers about corporate work, meetings, and business trips in Japanese.",
          xpWorth: 45,
          icon: "Briefcase",
          vocabulary: [
            { word: "Company", translation: "Kaisha", pronunciation: "kye-shah", example: "明日、新しい会社に行きます。" },
            { word: "Meeting", translation: "Kaigi", pronunciation: "kye-gee", example: "会議は三時から始まります。" },
            { word: "Work", translation: "Shigoto", pronunciation: "shee-goh-toh", example: "今日の仕事が終わりました。" }
          ],
          questions: [
            {
              id: "jp-adv1",
              type: "multiple-choice",
              questionText: "What does 'Kaisha' mean?",
              options: ["School", "Partner", "Company", "Station"],
              correctAnswer: "Company",
            },
            {
              id: "jp-adv2",
              type: "match",
              questionText: "Match Japanese business terms:",
              pairs: [
                { word: "Company", translation: "Kaisha" },
                { word: "Meeting", translation: "Kaigi" },
                { word: "Work", translation: "Shigoto" },
              ],
            },
            {
              id: "jp-adv3",
              type: "fill-blank",
              questionText: "Complete: 今日は大事な _____ (meeting) があります。",
              options: ["Kaisha", "Kaigi", "Shigoto", "Eki"],
              correctAnswer: "Kaigi",
            },
          ],
        },
        {
          id: "society-jp",
          title: "Advanced Society",
          description: "Formulate thoughts regarding future technology, and protecting our global environment.",
          xpWorth: 45,
          icon: "Globe",
          vocabulary: [
            { word: "Technology", translation: "Gijutsu", pronunciation: "gee-joo-tsoo", example: "最新の技術を学びます。" },
            { word: "Environment", translation: "Kankyou", pronunciation: "kahn-kyoh", example: "自然と環境を守りましょう。" },
            { word: "Future", translation: "Mirai", pronunciation: "mee-rye", example: "明るい未来を創りましょう。" }
          ],
          questions: [
            {
              id: "jp-soc1",
              type: "multiple-choice",
              questionText: "What does 'Mirai' translate to?",
              options: ["Tomorrow", "Yesterday", "Future", "Past"],
              correctAnswer: "Future",
            },
            {
              id: "jp-soc2",
              type: "match",
              questionText: "Match conceptual terms:",
              pairs: [
                { word: "Technology", translation: "Gijutsu" },
                { word: "Environment", translation: "Kankyou" },
                { word: "Future", translation: "Mirai" },
              ],
            },
            {
              id: "jp-soc3",
              type: "fill-blank",
              questionText: "Complete: 地球の _____ (environment) を守る活動に参加します。",
              options: ["Gijutsu", "Kankyou", "Mirai", "Kaigi"],
              correctAnswer: "Kankyou",
            },
          ],
        },
      ],
    },
    {
      id: 6,
      title: "Unit 6: Sentence Construction",
      description: "Master full sentence construction by integrating greetings, numbers, family, hobbies, business, and environmental terms.",
      lessons: [
        {
          id: "sentences-basic-jp",
          title: "Everyday Sentences",
          description: "Construct practical phrases using greetings, family, travel and basic vocabulary.",
          xpWorth: 50,
          icon: "Languages",
          vocabulary: [
            { word: "Hello, where is the hotel?", translation: "こんにちは、ホテルはどこですか。", pronunciation: "Konnichiwa, hoteru wa doko desu ka.", example: "すみません、こんにちは、ホテルはどこですか。" },
            { word: "Three green teas, please.", translation: "お茶を三つください。", pronunciation: "Ocha wo mittsu kudasai.", example: "こんにちは、お茶を三つください。" },
            { word: "I would like to travel with my family.", translation: "家族と一緒に旅行したいです。", pronunciation: "Kazoku to issho ni ryokou shitai desu.", example: "今年の夏は家族と一緒に旅行したいです。" }
          ],
          questions: [
            {
              id: "jp-sent1",
              type: "multiple-choice",
              questionText: "How do you say 'Three green teas, please.' in Japanese?",
              options: [
                "お茶を三つください。",
                "美味しい寿司を二つください。",
                "駅はどこですか。",
                "家族と一緒に旅行をします。"
              ],
              correctAnswer: "お茶を三つください。",
            },
            {
              id: "jp-sent2",
              type: "match",
              questionText: "Match the English sentences with their Japanese equivalents:",
              pairs: [
                { word: "Where is the hotel?", translation: "ホテルはどこですか。" },
                { word: "Three green teas, please.", translation: "お茶を三つください。" },
                { word: "I would like to travel with family.", translation: "家族と一緒に旅行したいです。" },
              ],
            },
            {
              id: "jp-sent3",
              type: "fill-blank",
              questionText: "Complete: 'Konnichiwa, hoteru wa _____ (where) desu ka.'",
              options: ["doko", "nani", "dare", "itsu"],
              correctAnswer: "doko",
            },
          ],
        },
        {
          id: "sentences-adv-jp",
          title: "Advanced Construction",
          description: "Build advanced sentences addressing company meetings, hobbies, and saving our planet's future.",
          xpWorth: 50,
          icon: "MessageCircleCode",
          vocabulary: [
            { word: "My hobby is protecting the planet.", translation: "私の趣味は地球を守ることです。", pronunciation: "Watashi no shumi wa chikyuu wo mamoru koto desu.", example: "私の趣味は地球を守ることと、リサイクルすることです。" },
            { word: "I have an important meeting at the company.", translation: "会社で大切な会議があります。", pronunciation: "Kaisha de taisetsu na kaigi ga arimasu.", example: "今日、会社で大切な会議があります。" },
            { word: "The future depends on protecting the environment.", translation: "未来は環境を守ることに依存しています。", pronunciation: "Mirai wa kankyou wo mamoru koto ni izon shite imasu.", example: "未来は地球環境を守る活動にかかっています。" }
          ],
          questions: [
            {
              id: "jp-sent4",
              type: "multiple-choice",
              questionText: "How do you translate 'My hobby is protecting the planet.' in Japanese?",
              options: [
                "私の趣味は地球を守ることです。",
                "今日、会社で会議があります。",
                "未来は私たちのプロジェクトにかかっています。",
                "赤いリンゴを三つ買います。"
              ],
              correctAnswer: "私の趣味は地球を守ることです。",
            },
            {
              id: "jp-sent5",
              type: "match",
              questionText: "Match the advanced Japanese phrases:",
              pairs: [
                { word: "Protecting the planet", translation: "地球を守ること" },
                { word: "Our future project", translation: "私たちの未来 of プロジェクト" },
                { word: "The company meeting", translation: "会社の会議" },
              ],
            },
            {
              id: "jp-sent6",
              type: "fill-blank",
              questionText: "Complete: Protecting the global environment -> 地球の _____ (environment) を守る。",
              options: ["Kankyou", "Mirai", "Shigoto", "Gijutsu"],
              correctAnswer: "Kankyou",
            },
          ],
        },
      ],
    },
  ],
};
