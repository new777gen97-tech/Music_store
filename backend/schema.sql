-- Music Instrument Store.kg: структура БД и стартовые данные (MySQL 8+ / MariaDB 10.5+).
-- Запуск:  mysql -u root -p --default-character-set=utf8mb4 < schema.sql
-- Если база musical_store уже есть, удалите её (все данные пропадут):
--   DROP DATABASE IF EXISTS musical_store;

CREATE DATABASE IF NOT EXISTS musical_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE musical_store;

-- Каталог
CREATE TABLE instruments (
    slug  VARCHAR(64)  NOT NULL,
    name  VARCHAR(100) NOT NULL,
    text  TEXT         NOT NULL,
    image VARCHAR(255) NOT NULL,
    sort  INT          NOT NULL,
    PRIMARY KEY (slug)
) ENGINE=InnoDB;

-- Бренды, остаток и цена каждого инструмента
CREATE TABLE brand_stock (
    slug  VARCHAR(64) NOT NULL,
    brand VARCHAR(64) NOT NULL,
    count INT UNSIGNED NOT NULL,
    price INT UNSIGNED NOT NULL,
    PRIMARY KEY (slug, brand),
    CONSTRAINT fk_stock_instrument FOREIGN KEY (slug) REFERENCES instruments (slug)
) ENGINE=InnoDB;

-- Пользователи (Google: email, Telegram: tg:<id>)
CREATE TABLE users (
    email      VARCHAR(190) NOT NULL,
    name       VARCHAR(190),
    picture    VARCHAR(512),
    last_login TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (email)
) ENGINE=InnoDB;

-- Токены входа
CREATE TABLE sessions (
    token   VARCHAR(64) NOT NULL,
    email   VARCHAR(190) NOT NULL,
    name    VARCHAR(190),
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (token),
    CONSTRAINT fk_session_user FOREIGN KEY (email) REFERENCES users (email) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Корзина (cart_id хранится в браузере)
CREATE TABLE cart_items (
    cart_id VARCHAR(64) NOT NULL,
    slug    VARCHAR(64) NOT NULL,
    brand   VARCHAR(64) NOT NULL,
    qty     INT NOT NULL,
    PRIMARY KEY (cart_id, slug, brand),
    CONSTRAINT chk_cart_qty CHECK (qty > 0),
    CONSTRAINT fk_cart_stock FOREIGN KEY (slug, brand) REFERENCES brand_stock (slug, brand)
) ENGINE=InnoDB;

-- Заказы (удалять нельзя: связи без каскада)
CREATE TABLE orders (
    id      INT NOT NULL AUTO_INCREMENT,
    email   VARCHAR(190) NOT NULL,
    slug    VARCHAR(64)  NOT NULL,
    brand   VARCHAR(64)  NOT NULL,
    qty     INT NOT NULL,
    payment ENUM('obank', 'mbank') NOT NULL,
    city    VARCHAR(80)  NOT NULL,
    address VARCHAR(255) NOT NULL,
    days    VARCHAR(32)  NOT NULL,
    total   INT UNSIGNED NOT NULL,
    created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_order_qty CHECK (qty > 0),
    CONSTRAINT fk_order_user  FOREIGN KEY (email) REFERENCES users (email),
    CONSTRAINT fk_order_stock FOREIGN KEY (slug, brand) REFERENCES brand_stock (slug, brand)
) ENGINE=InnoDB;

-- Стартовые данные
INSERT INTO instruments (slug, name, text, image, sort) VALUES
    ('guitar', 'Гитара', 'Классические, акустические и электрогитары для любого стиля — от первых аккордов до большой сцены.', '/img/instruments/guitar.jpg', 0),
    ('piano', 'Фортепиано', 'Рояли, пианино и цифровые модели: глубокий звук, идеальная клавиатура и вечная классика.', '/img/instruments/piano.jpg', 1),
    ('synthesizer', 'Синтезатор', 'Тысячи тембров, ритмы и эффекты: от домашних моделей до профессиональных рабочих станций.', '/img/instruments/synthesizer.jpg', 2),
    ('drums', 'Барабаны', 'Акустические и электронные установки — мощный ритм для репетиций, студии и концертов.', '/img/instruments/drums.jpg', 3),
    ('violin', 'Скрипка', 'Скрипки для учеников и музыкантов: тёплый звук, удобный гриф и полный комплект со смычком.', '/img/instruments/violin.jpg', 4),
    ('bass-guitar', 'Бас-гитара', 'Фундамент любой группы: четырёх- и пятиструнные басы с плотным, глубоким звуком.', '/img/instruments/bass-guitar.jpg', 5),
    ('saxophone', 'Саксофон', 'Альты и тенора с мягким, выразительным звуком — для джаза, эстрады и оркестра.', '/img/instruments/saxophone.jpg', 6),
    ('flute', 'Флейта', 'Поперечные флейты с лёгким механизмом и чистым, воздушным звуком.', '/img/instruments/flute.jpg', 7),
    ('cello', 'Виолончель', 'Глубокий, певучий голос, похожий на человеческий. Для солистов и камерных ансамблей.', '/img/instruments/cello.jpg', 8),
    ('ukulele', 'Укулеле', 'Компактный и солнечный инструмент: сопрано, концерт и тенор. Отлично подходит для начала.', '/img/instruments/ukulele.jpg', 9),
    ('trumpet', 'Труба', 'Яркий, звонкий звук для джаза, оркестра и духовых ансамблей.', '/img/instruments/trumpet.jpg', 10),
    ('trombone', 'Тромбон', 'Тромбоны с плавной кулисой и тёплым, мощным тембром.', '/img/instruments/trombone.jpg', 11),
    ('clarinet', 'Кларнет', 'Бархатный тембр и широкий диапазон — от классики до клезмера и джаза.', '/img/instruments/clarinet.jpg', 12),
    ('double-bass', 'Контрабас', 'Самый низкий голос струнной семьи: основа оркестра и джазового ансамбля.', '/img/instruments/double-bass.jpg', 13),
    ('viola', 'Альт', 'Чуть больше скрипки, чуть ниже по звучанию: мягкий, насыщенный тембр.', '/img/instruments/viola.jpg', 14),
    ('harp', 'Арфа', 'Волшебный перелив струн: концертные и небольшие домашние арфы.', '/img/instruments/harp.jpg', 15),
    ('accordion', 'Аккордеон', 'Цифровые аккордеоны Roland: живой звук, наушники и тысячи тембров в одном корпусе.', '/img/instruments/accordion.jpg', 16),
    ('bayan', 'Баян', 'Кнопочный баян с мощным, богатым звуком для народной и концертной музыки.', '/img/instruments/bayan.jpg', 17),
    ('harmonica', 'Губная гармошка', 'Маленькая, но очень выразительная: блюз, фолк и рок всегда под рукой.', '/img/instruments/harmonica.jpg', 18),
    ('xylophone', 'Ксилофон', 'Яркие деревянные пластины и чистый ритмичный звук для школ и оркестров.', '/img/instruments/xylophone.jpg', 19),
    ('organ', 'Орган', 'Электронные органы с богатой палитрой регистров и торжественным звучанием.', '/img/instruments/organ.jpg', 20),
    ('bagpipes', 'Волынка', 'Характерный гудящий звук, который невозможно спутать ни с чем.', '/img/instruments/bagpipes.jpg', 21),
    ('banjo', 'Банджо', 'Задорный звонкий тембр американского фолка и кантри.', '/img/instruments/banjo.jpg', 22),
    ('mandolin', 'Мандолина', 'Восемь струн и нежный, быстрый звук: фолк, блюграсс и классика.', '/img/instruments/mandolin.jpg', 23),
    ('handpan', 'Хэндпан', 'Современный медитативный инструмент, звучащий как капли воды.', '/img/instruments/handpan.jpg', 24);

INSERT INTO brand_stock (slug, brand, count, price) VALUES
    ('guitar', 'Yamaha', 11, 18000),
    ('guitar', 'Fender', 12, 22500),
    ('guitar', 'Gibson', 9, 34200),
    ('guitar', 'Ibanez', 10, 16200),
    ('piano', 'Yamaha', 5, 95000),
    ('piano', 'Roland', 7, 109200),
    ('piano', 'Korg', 6, 99800),
    ('piano', 'Steinway & Sons', 4, 427500),
    ('synthesizer', 'Yamaha', 8, 42000),
    ('synthesizer', 'Roland', 11, 48300),
    ('synthesizer', 'Korg', 12, 44100),
    ('drums', 'Yamaha', 6, 55000),
    ('drums', 'Roland', 8, 63200),
    ('violin', 'Yamaha', 9, 15000),
    ('violin', 'Fender', 3, 18800),
    ('bass-guitar', 'Yamaha', 7, 23000),
    ('bass-guitar', 'Fender', 10, 28800),
    ('bass-guitar', 'Gibson', 6, 43700),
    ('bass-guitar', 'Ibanez', 9, 20700),
    ('saxophone', 'Yamaha', 4, 68000),
    ('flute', 'Yamaha', 12, 14000),
    ('cello', 'Yamaha', 3, 45000),
    ('ukulele', 'Yamaha', 10, 5500),
    ('ukulele', 'Fender', 11, 6900),
    ('ukulele', 'Ibanez', 8, 5000),
    ('trumpet', 'Yamaha', 6, 32000),
    ('trombone', 'Yamaha', 4, 38000),
    ('clarinet', 'Yamaha', 5, 29000),
    ('double-bass', 'Yamaha', 2, 90000),
    ('viola', 'Yamaha', 4, 21000),
    ('harp', 'Разные производители', 2, 210000),
    ('accordion', 'Roland', 3, 55200),
    ('bayan', 'Разные производители', 2, 60000),
    ('harmonica', 'Разные производители', 3, 1800),
    ('xylophone', 'Yamaha', 5, 22000),
    ('organ', 'Korg', 4, 136500),
    ('bagpipes', 'Разные производители', 2, 52000),
    ('banjo', 'Fender', 5, 30000),
    ('banjo', 'Gibson', 4, 45600),
    ('banjo', 'Ibanez', 3, 21600),
    ('mandolin', 'Fender', 6, 21200),
    ('mandolin', 'Gibson', 5, 32300),
    ('mandolin', 'Ibanez', 4, 15300),
    ('handpan', 'Разные производители', 2, 65000);
