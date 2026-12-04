import { Store } from "./store";

const translations = new Map([
  ["cobalt-fold", ["Кобальтовый сгиб", "Гнутый синий металл и резкий солнечный свет превращают один объект в исследование плоскостей и теней.", "Форма и свет"]],
  ["glasshouse-after-dark", ["Теплица в сумерках", "Светящаяся теплица на фоне пейзажа цвета индиго. Сцена построена на сдержанной сумеречной палитре.", "Пиксель-арт и окружение"]],
  ["orange-interval", ["Оранжевый интервал", "Одни и те же округлые формы переходят с оранжево-чёрных плакатов на страницы зина-гармошки.", "Печатная графика и вёрстка"]],
  ["form-study", ["Исследование формы", "Эксперимент с отражающими поверхностями, невозможными петлями и характером одного объекта.", "Процедурная геометрия и материалы"]],
  ["seen-identity", ["Увидеть иначе", "Контрастная айдентика, построенная на простой идее: взглянуть с другой точки зрения.", "Айдентика, типографика, арт-дирекшн"]],
  ["bit-bloom", ["Бит и цветок", "Тихий натюрморт, собранный из простых пиксельных форм и нескольких цветов.", "Пиксельная иллюстрация и композиция"]],
  ["off-grid", ["Вне сетки", "Графическое исследование ритма и повторения для вымышленного музыкального издания.", "Редакционный дизайн, типографика"]],
  ["matter", ["Материя в движении", "Серия скульптурных форм на контрасте мягких очертаний и твёрдых поверхностей.", "Работа с материалами, 3D-композиция"]],
  ["in-good-form", ["В хорошей форме", "Концепция журнала о дизайне, в котором типографика становится главным изображением.", "Арт-дирекшн и вёрстка"]],
]);

export function localizeDemo(store: Store) {
  store.db.transaction(() => {
    for (const project of store.list(true)) {
      const copy = translations.get(project.slug);
      if (!copy || !project.demo || project.ru || !project.images.some(image => image.id === `demo-${project.slug}`)) continue;
      const [title, summary, role] = copy;
      project.ru = {
        title, summary, role,
        description: `Это демонстрационный проект для примера оформления портфолио.\n\n${summary}`,
        tools: "Демонстрационная графика",
      };
      project.images = project.images.map(image =>
        image.id === `demo-${project.slug}` && image.altRu === undefined
          ? {...image, altRu: `${title} — демонстрационная работа`} : image);
      store.db.prepare("UPDATE projects SET data = ? WHERE id = ?").run(JSON.stringify(project), project.id);
    }
    const profile = store.profile();
    if (!profile.ru && profile.name === "Maxim Presnov" && profile.headline === "Ideas into images." &&
        profile.intro === "Graphic designer exploring identity, dimension, and the space in between." &&
        profile.about === "I’m Maxim, a multidisciplinary graphic designer. I work across visual identities, 3D imagery, pixel art, and digital experiences. Different tools, one intention: make something worth looking at.") {
      store.setSetting("profile", {...profile, ru: {
        name: "Максим Преснов",
        headline: "Идеи в образах.",
        intro: "Графический дизайнер. Работаю с айдентикой, 3D и цифровой графикой.",
        about: "Я Максим, графический дизайнер. Работаю с айдентикой, 3D, пиксельной графикой и цифровым дизайном. Подбираю форму под идею и довожу её до готовой работы.",
      }});
    }
  })();
}
