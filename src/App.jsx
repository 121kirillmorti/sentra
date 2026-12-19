import { useEffect, useRef } from 'react';
import { createStage } from './scene.js';

// Telegram handle for the bot / contact. Change it here.
const TG = 'Femboyak228';
const tgLink = (text) => `https://t.me/${TG}?text=${encodeURIComponent(text)}`;

function Split({ text, className = '' }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} className="ch" style={{ '--i': i }} aria-hidden="true">{c === ' ' ? ' ' : c}</span>
      ))}
    </span>
  );
}

function Glass({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return <Tag ref={ref} onPointerMove={move} className={`glass ${className}`} {...rest}>{children}</Tag>;
}

const CASES = {
  retail: [
    ['Зона у входа', 'Камера отмечает линию у входа в магазин'],
    ['Прошёл — покупатель', 'Каждый, кто пересёк линию, засчитан'],
    ['Сам в таблице', 'Счётчик пишется в Google Sheets или 1С'],
  ],
  school: [
    ['Карта или турникет', 'Проход отмечен — приход записан'],
    ['Карты нет', 'Камера сверяет лицо с базой класса'],
    ['Сверка', 'Совпало — ок. Нет — учитель получает отметку'],
  ],
  how: [
    ['Камера', 'Видит вход, зону или проход'],
    ['Модель', 'Находит человека и позу. Кадр стирается'],
    ['Правила', 'Зона, линия, время, сверка'],
    ['Событие', 'Таблица, система или алерт'],
  ],
};

const INTEGRATIONS = [
  ['Google Sheets', 'Таблица покупателей и приходов'],
  ['1С:ЗУП', 'Табель и начисления'],
  ['Bitrix24', 'Выгрузка событий'],
  ['Турникеты и СКУД', 'Проход по карте'],
  ['Telegram', 'Алерты и отчёты в чат'],
  ['Журнал класса', 'Статус присутствия'],
];

export default function App() {
  const canvas = useRef(null);

  useEffect(() => {
    const stage = createStage(canvas.current);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      stage.setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)),
      { threshold: 0.3 },
    );
    document.querySelectorAll('.reveal, .split').forEach((el) => io.observe(el));
    return () => {
      stage.dispose();
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
      <div className="vignette" />

      <Glass as="header" className="nav">
        <a href="#top" className="logo"><span className="logo-dot" />SENTRA</a>
        <nav>
          <a href="#retail">Примеры</a>
          <a href="#how">Как работает</a>
          <a href="#desk">Оператор</a>
          <a href="#integrations">Интеграции</a>
        </nav>
        <a href={tgLink('Здравствуйте! Хочу SENTRA на свой объект.')} className="btn btn-red sm" target="_blank" rel="noopener">Telegram</a>
      </Glass>

      <main>
        <section id="top" className="screen hero">
          <div className="col">
            <span className="kicker reveal">Pre-seed · 2026 · Computer vision</span>
            <h1><Split text="SENTRA" /></h1>
            <p className="claim reveal">Камеры видят процесс.<br />Считают время и события.</p>
            <p className="lead reveal">Учёт по уже установленным камерам. Без видео в облаке.</p>
            <div className="row reveal">
              <a href={tgLink('Здравствуйте! Хочу пилот SENTRA.')} className="btn btn-red" target="_blank" rel="noopener">Попасть в пилот</a>
              <a href="#retail" className="btn btn-ghost">Как это работает ↓</a>
            </div>
            <div className="chips reveal">
              <Glass className="chip">0 видео в облаке</Glass>
              <Glass className="chip">Одна камера — 4 функции</Glass>
              <Glass className="chip">Установка за день</Glass>
            </div>
          </div>
          <div className="scroll-hint">Листай — камера оживает</div>
        </section>

        <section id="retail" className="screen left">
          <div className="col reveal">
            <span className="kicker">01 · Ритейл</span>
            <h2>Магазин: покупатели считаются сами</h2>
            <Glass className="photo"><img src="img/store.jpg" alt="Супермаркет с покупателями" /></Glass>
            <div className="cards">
              {CASES.retail.map(([t, d], i) => (
                <Glass key={t} className="card"><i>0{i + 1}</i><b>{t}</b><span>{d}</span></Glass>
              ))}
            </div>
            <p className="note">Лица не распознаются — считается только проход.</p>
          </div>
        </section>

        <section id="school" className="screen right">
          <div className="col reveal">
            <span className="kicker">02 · Школа</span>
            <h2>Пришёл ли ученик — даже без карты</h2>
            <Glass className="photo"><img src="img/school.jpg" alt="Учительница и ученики в классе" /></Glass>
            <div className="cards">
              {CASES.school.map(([t, d], i) => (
                <Glass key={t} className="card"><i>0{i + 1}</i><b>{t}</b><span>{d}</span></Glass>
              ))}
            </div>
            <p className="note">Распознавание лиц — только с согласия родителей.</p>
          </div>
        </section>

        <section id="how" className="screen left">
          <div className="col reveal">
            <span className="kicker">03 · Как работает</span>
            <h2>Одна логика для всех сценариев</h2>
            <div className="cards grid-2">
              {CASES.how.map(([t, d], i) => (
                <Glass key={t} className="card"><i>0{i + 1}</i><b>{t}</b><span>{d}</span></Glass>
              ))}
            </div>
            <p className="note red">Видео не хранится — остаются только события.</p>
          </div>
        </section>

        <section id="desk" className="screen right">
          <div className="col reveal">
            <span className="kicker">04 · Оператор</span>
            <h2>Всё на одном экране</h2>
            <p>Дашборд показывает людей в зоне, простои и тревоги в реальном времени.</p>
            <div className="stats">
              <Glass className="stat"><b>47</b><span>сейчас в зоне</span></Glass>
              <Glass className="stat"><b>12 мин</b><span>простой участка 3</span></Glass>
              <Glass className="stat red"><b>ALERT</b><span>каска не обнаружена</span></Glass>
            </div>
          </div>
        </section>

        <section id="integrations" className="screen final">
          <div className="col reveal">
            <span className="kicker">05 · Интеграции</span>
            <h2>Подключается к тому, что уже есть</h2>
            <div className="cards grid-3">
              {INTEGRATIONS.map(([t, d]) => (
                <Glass key={t} className="card"><b>{t}</b><span>{d}</span></Glass>
              ))}
            </div>

            <Glass className="tg">
              <div className="tg-head"><span className="tg-dot" />SENTRA · бот</div>
              <div className="bubble">🔴 Алерт: каска не обнаружена, участок 3<em>12:41</em></div>
              <div className="bubble">Магазин · зона у входа: 47 проходов за час<em>12:43</em></div>
              <a href={tgLink('Здравствуйте! Хочу подключить SENTRA в Telegram.')} className="btn btn-red" target="_blank" rel="noopener">Подключить Telegram</a>
            </Glass>

            <div className="cta">
              <h3>Ищем первые объекты для пилота.</h3>
              <a href={tgLink('Здравствуйте! Хочу пилот SENTRA.')} className="btn btn-red" target="_blank" rel="noopener">Написать в Telegram</a>
            </div>
            <p className="foot">SENTRA · видео не записывается · распознавание лиц только с согласия</p>
          </div>
        </section>
      </main>
    </>
  );
}
