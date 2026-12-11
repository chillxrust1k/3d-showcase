# ВОРС: 3D-витрина мебели

**[▶ Открыть демо](https://chillxrust1k.github.io/3d-showcase/)** · работает в браузере, на телефоне можно поставить мебель в комнату через AR

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=black)
![model-viewer](https://img.shields.io/badge/model--viewer-4.4-4285F4?logo=google&logoColor=white)
![glTF](https://img.shields.io/badge/glTF-2.0-87C540)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-deployed-222?logo=github)

Интерактивная страница товара для вымышленного магазина бархатной мебели. Модель можно вращать и приближать, менять обивку, смотреть подписи к деталям и реальные габариты, а с телефона ставить мебель в комнату через AR.

![Кресло](docs/chair.png)

## Что умеет

- **3D-просмотр** на базе [`<model-viewer>`](https://modelviewer.dev) (three.js внутри): вращение, масштаб, автоповорот, мягкие тени.
- **Смена обивки без перезагрузки**: цвета зашиты в саму модель (расширение glTF `KHR_materials_variants`), кнопки переключают их на лету.
- **Хотспоты**: точки на модели с описанием сиденья, спинки и ножек.
- **Габариты**: ширина, высота и глубина считаются из bounding box модели и рисуются пунктиром поверх 3D (SVG, пересчёт при каждом движении камеры).
- **AR**: «Посмотреть у себя в комнате» на Android (Scene Viewer / WebXR) и iOS (Quick Look).
- **Два товара** на вкладках, ссылка запоминает выбор (`?model=sofa`).
- **Корзина-демо**: счётчик в `localStorage` и всплывающие уведомления.
- **Адаптив** от 320 px до широких экранов, поддержка `prefers-reduced-motion`, фокус с клавиатуры.

| Габариты дивана | Мобильная версия |
|---|---|
| ![Габариты дивана](docs/sofa-dimensions.png) | <img src="docs/mobile.png" alt="Мобильная версия" width="260"> |

## Стек

HTML, CSS (Grid, custom properties, `color-mix`), JavaScript (ES-модули), Web Components (`<model-viewer>` 4.4), glTF/GLB. Без сборщика и без сервера: чистая статика.

## Запуск

Модели грузятся через `fetch`, поэтому открывать `index.html` двойным кликом нельзя, нужен любой локальный сервер:

```bash
npx serve .
# или
python -m http.server 8000
```

## Деплой на GitHub Pages

Сайт опубликован по адресу **https://chillxrust1k.github.io/3d-showcase/**.

Как это настроено: Settings → Pages → Source: `Deploy from a branch`, ветка `main`, папка `/ (root)`. Каждый пуш в `main` обновляет сайт примерно за минуту.

Файл `.nojekyll` уже лежит в папке, все пути относительные.

## Структура

```
index.html          разметка страницы
css/style.css       стили и адаптив
js/app.js           данные товаров, обивки, хотспоты, габариты, корзина
models/*.glb        3D-модели
vendor/             model-viewer 4.4.0 (локальная копия, без CDN)
docs/               скриншоты для README
```

## История

Проект вырос из учебной лабораторной по 3D на вебе. Исходная версия не запускалась: `three.module.js` подключался без своего `three.core.js`, а `GLTFLoader` и `OrbitControls` импортировали `'three'` без import map и ссылались на отсутствующий `BufferGeometryUtils.js`. В модели был куб без материалов. Здесь всё собрано заново как витрина товара.

## Лицензии моделей

- «Sheen Chair»: CC0 1.0, автор Eric Chadwick, © Wayfair LLC.
- «Glam Velvet Sofa»: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), автор Eric Chadwick, © Wayfair LLC.

Обе модели взяты из [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets). `<model-viewer>`: © Google, лицензия Apache 2.0.
