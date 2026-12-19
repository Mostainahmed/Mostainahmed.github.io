// OOP basics: a story-driven lesson. Data and scenes only; engine.js makes it interactive.
// Scenes are laid out on a screen grid (screen x, y); blocks are centred on their `at` point.
import { scene, box, flow, tag } from '../iso.js';

// ---------- scene 1: one shared table, three scripts writing to it ----------
const sheet = scene([
  box({ at: [0, 80], w: 220, d: 120, h: 18, tone: 'sand', k: 'data', top: 'seats', label: 'Shared seat data', sub: 'plain arrays: A12, A13, B4 …' }),
  box({ at: [-300, -60], w: 80, d: 80, h: 46, tone: 'blue', k: 'checkout', label: 'Checkout' }),
  box({ at: [0, -230], w: 80, d: 80, h: 46, tone: 'slate', k: 'admin', label: 'Admin tool' }),
  box({ at: [300, -60], w: 80, d: 80, h: 46, tone: 'slate', k: 'refund', label: 'Refund job' }),
  flow([[-228, -52], [-100, 22]], { k: 'w1', dots: 2, tone: 'info' }),
  flow([[0, -145], [0, -20]], { k: 'w2', dots: 2, tone: 'info' }),
  flow([[228, -52], [100, 22]], { k: 'w3', dots: 2, tone: 'info' }),
  tag(-150, -55, "status = 'sold'", { k: 't1' }),
  tag(85, -100, "status = 'free'", { k: 't2' }),
  tag(155, -55, "status = 'refunded'", { k: 't3' }),
  tag(235, 150, 'A12 sold twice', { k: 'bug', tone: 'bad', icon: '!' }),
]);

// ---------- scene 2: a blueprint, objects stamped from it, and a locked door ----------
const OBJ = [[-40, 60, 'A12'], [130, 60, 'A13'], [300, 60, 'B4']];
const blueprint = scene([
  box({ at: [-390, 60], w: 110, d: 110, h: 64, tone: 'blueprint', k: 'class', top: 'Seat', label: 'class Seat', sub: 'the blueprint' }),
  flow([[-292, 40], [-130, 40]], { k: 'new', dots: 3, dur: 1.6, tone: 'ink' }),
  tag(-210, 0, 'new Seat()', { k: 'new' }),
  ...OBJ.map(([sx, sy, code], i) => box({ at: [sx, sy], w: 80, d: 80, h: 46, tone: 'teal', k: `o${i}`, top: code, label: `seat ${code}` })),
  tag(-40, 145, 'free', { k: 's0-free' }),
  tag(-40, 145, 'held', { k: 's0-held', tone: 'ok' }),
  tag(130, 145, 'free', { k: 's1' }),
  tag(300, 145, 'sold', { k: 's2' }),
  box({ at: [-40, -240], w: 80, d: 80, h: 46, tone: 'blue', k: 'checkout', label: 'Checkout' }),
  box({ at: [300, -240], w: 80, d: 80, h: 46, tone: 'slate', k: 'admin', label: 'Admin tool' }),
  flow([[-40, -150], [-40, -30]], { k: 'ok', dots: 2, tone: 'ok' }),
  tag(60, -95, 'hold()  ✓', { k: 'ok', tone: 'ok' }),
  flow([[300, -150], [300, -90]], { k: 'bad', tone: 'bad', dashed: true }),
  tag(300, -62, "status = 'free'  ✗ private", { k: 'bad', tone: 'bad' }),
  tag(-40, 200, 'inside hold(): check · set heldUntil · log', { k: 'inside', tone: 'info' }),
]);

// ---------- scene 3: seat types — a class tree that explodes, then small parts ----------
const KIDS = [[-300, -80, 'VIP', 'VipSeat'], [0, -80, 'Aisle', 'AisleSeat'], [300, -80, 'View', 'RestrictedViewSeat']];
const RULES = [[-150, 'VIP', 'VipRule'], [0, 'Aisle', 'AisleRule'], [150, 'View', 'RestrictedViewRule']];
const MIX = [[-390, 120, 'VIP + Aisle'], [-130, 120, 'VIP + View'], [130, 120, 'Aisle + View'], [390, 120, 'all three']];
const types = scene([
  box({ at: [0, -260], w: 90, d: 90, h: 50, tone: 'teal', k: 'base', top: 'Seat' }),
  ...KIDS.map(([sx, sy]) => flow([[sx * 0.82, sy - 52], [sx * 0.14, -214]], { k: 'tree', tone: 'ink' })),
  ...KIDS.map(([sx, sy, top, label]) => box({ at: [sx, sy], w: 80, d: 80, h: 42, tone: 'sand', k: 'kids', top, label })),
  ...MIX.map(([sx, sy, label]) => box({ at: [sx, sy], w: 64, d: 64, h: 30, tone: 'orange', k: 'mix', label })),
  tag(0, 215, '3 options → 7 classes, 4 options → 15', { k: 'mix', tone: 'bad', icon: '!' }),
  tag(0, -345, 'Seat.price() changed', { k: 'fragile', tone: 'bad', icon: '!' }),
  tag(0, 20, 'every child may now break', { k: 'fragile', tone: 'bad' }),
  // composition
  box({ at: [-250, 0], w: 110, d: 110, h: 56, tone: 'teal', k: 'cseat', top: 'Seat', label: 'Seat', sub: 'has a list of price rules' }),
  ...RULES.map(([sy]) => flow([[-150, -8], [70, sy - 8]], { k: 'has', tone: 'ink' })),
  ...RULES.map(([sy]) => flow([[-150, -8], [70, sy - 8]], { k: 'call', tone: 'ok', dots: 1, dur: 1.8 })),
  ...RULES.map(([sy, top, label]) => box({ at: [150, sy], w: 70, d: 70, h: 30, tone: 'sand', k: 'rules', top, label })),
  tag(330, -160, '+ €20', { k: 'out', tone: 'ok' }),
  tag(330, -10, '+ €5', { k: 'out', tone: 'ok' }),
  tag(330, 140, '− 20 %', { k: 'out', tone: 'ok' }),
  tag(-250, 120, 'rule.apply(price) — same call, 3 behaviours', { k: 'out', tone: 'info' }),
]);

// ---------- scene 4: a socket, not a wire ----------
const payment = scene([
  box({ at: [-400, 0], w: 80, d: 80, h: 46, tone: 'blue', k: 'checkout', label: 'Checkout' }),
  box({ at: [-100, 0], w: 120, d: 120, h: 12, tone: 'blueprint', k: 'socket', top: 'interface', label: 'PaymentGateway', sub: 'charge(order): Receipt' }),
  flow([[-330, -6], [-210, -6]], { k: 'c2s', dots: 2, tone: 'info' }),
  box({ at: [230, -150], w: 80, d: 80, h: 46, tone: 'blue', k: 'stripe', label: 'StripeGateway' }),
  box({ at: [230, 160], w: 80, d: 80, h: 46, tone: 'sand', k: 'fake', label: 'FakeGateway', sub: 'records charges, no network' }),
  flow([[10, -30], [160, -120]], { k: 'prod', dots: 2, tone: 'info' }),
  tag(60, -110, 'live site', { k: 'prod' }),
  flow([[10, 20], [160, 130]], { k: 'test', dots: 2, tone: 'ok' }),
  tag(60, 115, 'tests', { k: 'test', tone: 'ok' }),
  box({ at: [560, -300], w: 100, d: 100, h: 54, tone: 'blueprint', k: 'http', top: 'abstract', label: 'HttpGateway' }),
  tag(560, -420, 'shared: timeouts · logs · error mapping', { k: 'http', tone: 'info' }),
  tag(620, 110, 'idempotency key on every charge', { k: 'pp', tone: 'ok' }),
  box({ at: [620, 20], w: 80, d: 80, h: 46, tone: 'blue', k: 'paypal', label: 'PayPalGateway' }),
  flow([[300, -160], [462, -300]], { k: 'ext', tone: 'ink', dashed: true }),
  flow([[640, -40], [652, -295]], { k: 'ext', tone: 'ink', dashed: true }),
  tag(400, -175, 'extends', { k: 'ext' }),
  flow([[10, -6], [545, 14]], { k: 'pp', dots: 1, tone: 'info' }),
]);

const m = (label, value, tone = '') => ({ label, value, tone });

export default {
  title: 'OOP basics',
  summary: 'Why objects exist, told through one concert hall\'s ticket shop: classes, objects, encapsulation, inheritance, composition, polymorphism and interfaces.',
  minutes: 15,
  level: 'Beginner',
  scenes: { sheet, blueprint, types, payment },
  learn: [
    'Why data and its rules belong together',
    'Class vs object',
    'Encapsulation and abstraction',
    'Inheritance, and when it hurts',
    'Composition and polymorphism',
    'Interfaces vs abstract classes',
  ],
  steps: [
    {
      id: 'box-office', short: 'Box office', tag: 'Setup', title: 'Lena\'s concert hall', scene: 'sheet', learn: 0,
      show: ['data', 'checkout', 'admin', 'refund', 'w1', 'w2', 'w3', 't1', 't2', 't3'],
      metrics: [m('Seat rules live in', '3 scripts'), m('Who can change a seat', 'anyone'), m('Seats sold twice', '0')],
      text: ['Lena runs the box office of a 500-seat concert hall. You build her online shop.', 'Every seat for Friday\'s concert is a row in shared data: a code like **A12** and a status. Three parts of the code change it directly: **checkout**, the **admin tool** and a nightly **refund job**.'],
      callout: { kind: 'key', text: 'Nothing is wrong yet. Data in one place, code in another: this is how most programs start.' },
    },
    {
      id: 'sold-twice', short: 'Sold twice', tag: 'Problem', title: 'Friday night: seat A12 is sold twice', scene: 'sheet', learn: 0,
      show: ['data', 'checkout', 'admin', 'refund', 'w1', 'w2', 'w3', 't1', 't2', 't3', 'bug'], focus: ['data', 'checkout', 'admin', 'w1', 'w2', 't1', 't2', 'bug'],
      metrics: [m('Seat rules live in', '3 scripts', 'bad'), m('Who can change a seat', 'anyone', 'bad'), m('Seats sold twice', '1', 'bad')],
      text: ['A fan buys A12. An hour later Lena "tidies up" in the admin tool and sets A12 back to **free**. Checkout sells it again.', 'The rule "a sold seat can only be freed by a refund" was written in checkout. The admin tool never knew it.'],
      callout: { kind: 'watch', text: 'When data can be changed from anywhere, every place must remember every rule. One day one of them forgets.' },
      changed: [['-', 'A12 set to free by the admin tool'], ['!', 'Two fans hold tickets for A12']],
    },
    {
      id: 'blueprint', short: 'Blueprint', tag: 'Idea', title: 'Put the data and its rules together', scene: 'blueprint', learn: 1,
      show: ['class'],
      metrics: [m('Seat rules live in', '1 class', 'ok'), m('Objects made', '0'), m('Seats sold twice', '0')],
      text: ['A **class** is a blueprint. It says what a seat *has* (a code, a status) and what it can *do* (`hold()`, `sell()`, `release()`).', 'The rules move into those methods. Now there is one place to read, test and fix them.', 'One detail: a status belongs to one concert. A12 can be sold for Friday and free on Saturday, so real shops model a seat *for one concert*, often called a `Ticket`. In this lesson, `Seat` means exactly that.'],
      callout: { kind: 'key', text: 'A class is code you write once. It does nothing until you make objects from it.' },
      code: {
        php: "final class Seat\n{\n    private string $status = 'free';\n\n    public function __construct(public readonly string $code) {}\n\n    public function hold(string $customerId): void { /* rules here */ }\n}",
        ts: "class Seat {\n  #status: 'free' | 'held' | 'sold' = 'free';\n\n  constructor(readonly code: string) {}\n\n  hold(customerId: string): void { /* rules here */ }\n}",
      },
    },
    {
      id: 'objects', short: 'Objects', tag: 'Idea', title: 'One blueprint, 500 seats', scene: 'blueprint', learn: 1,
      show: ['class', 'new', 'o0', 'o1', 'o2', 's0-free', 's1', 's2'],
      metrics: [m('Seat rules live in', '1 class', 'ok'), m('Objects made', '500', 'ok'), m('Seats sold twice', '0')],
      text: ['`new Seat(\'A12\')` builds an **object** from the blueprint. Do it 500 times and you get 500 seats.', 'Each object keeps its **own** status. Selling B4 changes nothing about A12. They share the code, not the data.'],
      callout: { kind: 'key', text: 'Class = blueprint (one). Object = a thing built from it (many), each with its own data.' },
      changed: [['+', '500 seat objects, one per real seat']],
    },
    {
      id: 'encapsulation', short: 'Locked door', tag: 'Fix', title: 'Encapsulation: a locked door with one handle', scene: 'blueprint', learn: 2,
      show: ['class', 'o0', 'o1', 'o2', 's0-held', 's1', 's2', 'checkout', 'admin', 'ok', 'bad'], focus: ['o0', 'o2', 's0-held', 's2', 'checkout', 'admin', 'ok', 'bad'],
      metrics: [m('Who can change a seat', 'only Seat', 'ok'), m('Seat rules live in', '1 class', 'ok'), m('Seats sold twice', '0', 'ok')],
      text: ['The status is **private**: code outside `Seat` cannot touch it. The only way in is a **public method** like `hold()`, and the method checks the rules first.', 'Checkout calls `hold()` and it works. The admin tool tries `status = \'free\'` on a sold seat, and the language itself refuses.', 'This fixes a *rules* bug: one caller skipping a rule. Two fans clicking "buy" at the same second is a different bug (a race), and private fields don\'t stop it. That needs a database lock or a unique constraint, which is a later lesson.'],
      callout: { kind: 'key', text: 'Encapsulation is not "getters and setters". It means the object protects its own rules, so no caller can skip them.' },
      changed: [['+', 'A12 held through hold()'], ['-', 'Direct write to status refused']],
      code: {
        php: "public function hold(string $customerId): void\n{\n    if ($this->status !== 'free') {\n        throw new SeatNotAvailable($this->code);\n    }\n    $this->status = 'held';\n    $this->heldBy = $customerId;\n}\n\n$seat->status = 'free'; // Error: cannot access private property",
        ts: "hold(customerId: string): void {\n  if (this.#status !== 'free') {\n    throw new SeatNotAvailable(this.code);\n  }\n  this.#status = 'held';\n  this.#heldBy = customerId;\n}\n\nseat.#status = 'free'; // error: #status is private\n// TS `private` is only checked when compiling; #status is private at runtime too.",
      },
    },
    {
      id: 'abstraction', short: 'Abstraction', tag: 'Idea', title: 'Abstraction: press the button, skip the wiring', scene: 'blueprint', learn: 2,
      show: ['class', 'o0', 'o1', 'o2', 's0-held', 's1', 's2', 'checkout', 'ok', 'inside'], focus: ['o0', 'checkout', 'ok', 'inside', 's0-held'],
      metrics: [m('What checkout must know', '1 method', 'ok'), m('Seat rules live in', '1 class', 'ok'), m('Seats sold twice', '0', 'ok')],
      text: ['Inside `hold()` a lot happens: check the status, set a 10-minute expiry, record who holds it.', 'Checkout knows none of that. It calls `hold()`. Later Lena wants 15 minutes instead of 10: you change one method, and checkout does not change at all.'],
      callout: { kind: 'key', text: 'Abstraction = show *what* it does, hide *how*. Encapsulation is how you enforce it.' },
    },
    {
      id: 'seat-types', short: 'Seat types', tag: 'Problem', title: 'New seat types, and a family tree', scene: 'types', learn: 3,
      show: ['base', 'tree', 'kids', 'mix'],
      metrics: [m('Seat options', '3'), m('Classes to write', '1 + 3 + 4', 'bad'), m('Next option adds', '8 more', 'bad')],
      text: ['Lena adds **VIP** seats (+€20, with lounge access), **aisle** seats (+€5) and **restricted-view** seats (−20%).', 'The first idea: **inheritance**. `VipSeat extends Seat`, and so on. But a seat can be VIP *and* on the aisle. Every mix needs its own class, and the count doubles with each new option.'],
      callout: { kind: 'watch', text: 'If you find yourself naming classes like VipAisleRestrictedViewSeat, the design is telling you something.' },
    },
    {
      id: 'fragile-base', short: 'Fragile base', tag: 'Problem', title: 'Inheritance: is-a, and where it hurts', scene: 'types', learn: 3,
      show: ['base', 'tree', 'kids', 'mix', 'fragile'], focus: ['base', 'tree', 'kids', 'fragile'],
      metrics: [m('Classes to write', '8', 'bad'), m('Classes to retest after one change', 'all 8', 'bad'), m('Seats sold twice', '0', 'ok')],
      text: ['A child class gets everything from its parent, including the parent\'s inside details.', 'You fix a rounding bug in `Seat::price()`. `VipSeat` had overridden half of it and called the other half. Its prices are now wrong, and no test of `Seat` shows it.'],
      callout: { kind: 'key', text: 'Inheritance is fine for a true, shallow "is-a" where you own both classes. It is risky as a way to reuse code.' },
      changed: [['!', 'One fix in the parent changes every child']],
    },
    {
      id: 'composition', short: 'Small parts', tag: 'Fix', title: 'Composition: build a seat from small parts', scene: 'types', learn: 4,
      show: ['cseat', 'has', 'rules'],
      metrics: [m('Classes to write', '1 + 3', 'ok'), m('Next option adds', '1 class', 'ok'), m('Seat options', 'any mix', 'ok')],
      text: ['Instead of being a VIP seat, a seat **has** a list of price rules. VIP is one small rule. Aisle is another.', 'A VIP aisle seat is just a seat with two rules in its list. A new option is one new rule, and nothing old changes.', 'Not every price rule belongs to the seat. An early-bird discount depends on *when* you buy, not on the seat, so it belongs to pricing at checkout.'],
      callout: { kind: 'key', text: '"Has-a" beats "is-a" when things combine. Prefer composition over inheritance.' },
      code: {
        php: "interface PriceRule\n{\n    public function apply(Money $price): Money;\n}\n\n$seat = new Seat('A12', rules: [new VipRule(), new AisleRule()]);",
        ts: "interface PriceRule {\n  apply(price: Money): Money;\n}\n\nconst seat = new Seat('A12', [new VipRule(), new AisleRule()]);",
      },
    },
    {
      id: 'polymorphism', short: 'Same call', tag: 'Idea', title: 'Polymorphism: same call, different behaviour', scene: 'types', learn: 4,
      show: ['cseat', 'call', 'rules', 'out'],
      metrics: [m('if/else on seat type', '0', 'ok'), m('Base price', '€40'), m('A12 (VIP + restricted view)', '€48', 'ok')],
      text: ['To price a seat, it loops over its rules and calls `apply()` on each. It never asks "which rule are you?".', 'Each rule answers the same call in its own way. That is **polymorphism**: one message, many shapes.', 'Order matters: €40 + €20 = €60, then −20% = **€48**. The other way round gives €52. So the seat applies its rules in a fixed, written-down order (for example: surcharges first, then discounts).'],
      callout: { kind: 'key', text: 'Polymorphism removes the big switch statement. New behaviour = new class, not a new branch.' },
      code: {
        php: "public function price(): Money\n{\n    $price = $this->basePrice;\n    foreach ($this->rules as $rule) {\n        $price = $rule->apply($price);\n    }\n    return $price;\n}",
        ts: "price(): Money {\n  return this.rules.reduce(\n    (price, rule) => rule.apply(price),\n    this.basePrice,\n  );\n}",
      },
    },
    {
      id: 'interface', short: 'Socket', tag: 'Fix', title: 'Interfaces: a socket, not a wire', scene: 'payment', learn: 5,
      show: ['checkout', 'socket', 'c2s', 'stripe', 'fake', 'prod', 'test'],
      metrics: [m('Checkout depends on', 'PaymentGateway', 'ok'), m('Tests that charge a real card', '0', 'ok'), m('Lines to change to swap provider', '0', 'ok')],
      text: ['Checkout needs to take payments. If it calls Stripe directly, every test hits Stripe, and switching providers means rewriting checkout.', 'So checkout talks to an **interface**, `PaymentGateway`: a promise of a `charge()` method, with no code. The live site plugs in `StripeGateway`. Tests plug in `FakeGateway`.'],
      callout: { kind: 'key', text: 'An interface is a socket. Anything with the right plug fits, and the wall never changes.' },
      code: {
        php: "interface PaymentGateway\n{\n    public function charge(Order $order): Receipt;\n}\n\nfinal class Checkout\n{\n    public function __construct(private PaymentGateway $payments) {}\n}",
        ts: "interface PaymentGateway {\n  charge(order: Order): Promise<Receipt>;\n}\n\nclass Checkout {\n  constructor(private payments: PaymentGateway) {}\n}",
      },
    },
    {
      id: 'abstract-class', short: 'Abstract class', tag: 'Idea', title: 'Interface or abstract class?', scene: 'payment', learn: 5,
      show: ['checkout', 'socket', 'c2s', 'stripe', 'fake', 'prod', 'test', 'http', 'paypal', 'ext', 'pp'], focus: ['socket', 'stripe', 'http', 'paypal', 'ext', 'pp', 'fake'],
      metrics: [m('Shared HTTP code', '1 copy', 'ok'), m('Charges after a retry', '1, never 2', 'ok'), m('Classes a provider can extend', '1')],
      text: ['Lena adds PayPal. Stripe and PayPal both need the same timeouts, logging and error mapping. Writing that twice is a waste.', 'An **abstract class** `HttpGateway` holds that shared code and leaves `charge()` for each child to fill in. The fake doesn\'t need HTTP, so it only implements the interface.', 'Retries need care. If a charge times out, the money may already have moved. So every charge sends an **idempotency key**, and the provider answers a repeat with the first result: a retry can never charge twice. The retrying itself can live in a small `RetryingGateway` that wraps any gateway: composition again, no base class needed.'],
      callout: { kind: 'key', text: 'Interface: a contract, implement as many as you like. In PHP and TypeScript it has no code; in Java it can have default methods (Java 8+) and private helpers (Java 9+). Abstract class: shared code and state, extend only one. Often you use both.' },
    },
    {
      id: 'recap', short: 'Recap', tag: 'Recap', title: 'What you can now say in an interview', scene: 'blueprint', learn: 5,
      show: ['class', 'new', 'o0', 'o1', 'o2', 's0-held', 's1', 's2', 'checkout', 'admin', 'ok', 'bad'],
      metrics: [m('Seat rules live in', '1 class', 'ok'), m('Who can change a seat', 'only Seat', 'ok'), m('Seats sold twice', '0', 'ok')],
      recap: [
        'A **class** is a blueprint; **objects** are built from it, each with its own data.',
        '**Encapsulation**: private data, public methods that guard the rules.',
        '**Abstraction**: callers know *what* a method does, not *how*.',
        '**Inheritance** for a true, shallow "is-a"; **composition** when things combine.',
        '**Polymorphism**: one call, many behaviours, no type switch.',
        '**Interface** = contract (Java adds default methods); **abstract class** = shared code and state.',
        '**Payments**: a retry is only safe with an idempotency key.',
      ],
      callout: { kind: 'key', text: 'Next: try 3 real situations, then a short quiz.' },
    },
  ],

  scenarios: [
    {
      title: 'The admin "quick fix"',
      story: 'Support asks for a "reset seat" button. A teammate makes `Seat::$status` public so the admin page can set it. Two weeks later, seats show **sold** with no order behind them.',
      asks: ['What went wrong, in one sentence?', 'How do you give admins a reset without opening the door again?'],
      answer: '**What went wrong:** making `status` public moved the rules out of `Seat`. Any code can now set any status.\n\n**Fix:** make it private again and add an intention method such as `adminRelease(string $reason)`. It checks the rule (a sold seat needs a refund first), changes the status and records who did it. Admins get their button; the rule stays in one place. Add a unit test for the rule.',
      trap: '"Add a check in the admin controller." Now the rule lives in two places, and the next caller (a script, a job) skips it again.',
    },
    {
      title: 'StudentCorporatePremiumCustomer',
      story: 'An app has `Customer`, `PremiumCustomer extends Customer` and `StudentCustomer extends Customer`. Sales now wants corporate discounts, and some students are premium. A pull request adds `PremiumStudentCustomer`.',
      asks: ['What will this look like after two more customer types?', 'What design would you suggest instead?'],
      answer: '**What breaks:** every new type doubles the mixes. With 4 types you need up to 15 classes, and a change to `Customer` can break all of them.\n\n**Better:** one `Customer` class that *has* a list of discount policies (`StudentDiscount`, `PremiumPerks`, `CorporateRate`), each behind one small interface. A premium student is a customer with two policies. A new type is one new policy class.',
      trap: '"Use multiple inheritance or traits for each mix." Traits share code, but you still get one class per mix and the same explosion.',
    },
    {
      title: 'The test suite charged a real card',
      story: 'Checkout creates `new StripeClient()` inside its `pay()` method. The tests run against Stripe\'s sandbox: they take 4 minutes, fail when the network is slow, and one night a misconfigured key charged a real card.',
      asks: ['What is the design problem?', 'How do you fix it so tests are fast and safe?'],
      answer: '**Problem:** checkout depends on a concrete class it builds itself, so nothing can swap it out.\n\n**Fix:** checkout asks for a `PaymentGateway` interface in its constructor. The app wires in `StripeGateway`; tests pass a `FakeGateway` that records charges in memory. Tests become fast and offline, and keep one separate, opt-in test for the real Stripe sandbox.',
      trap: '"Mock the HTTP calls with a library." It helps, but checkout still knows about Stripe, and switching provider still means rewriting it.',
    },
  ],

  quiz: [
    { q: 'What is the difference between a class and an object?', options: ['They are the same thing', 'A class is the blueprint; an object is one thing built from it, with its own data', 'An object is the blueprint; a class is built from it', 'A class holds data; an object holds methods'], answer: 1, why: 'You write the class once. `new` builds objects from it, and each keeps its own state.', step: 'objects' },
    { q: 'Why is `status` private in `Seat`?', options: ['It makes the code faster', 'So every change goes through methods that check the rules', 'Because the language requires it', 'So the database can read it'], answer: 1, why: 'Private data plus public methods means no caller can skip a rule like "a sold seat can\'t be held".', step: 'encapsulation' },
    { q: 'Which sentence describes encapsulation best?', options: ['Writing a getter and setter for every field', 'Putting every class in its own file', 'An object protects its own data and rules; others use its public methods', 'Hiding code from other developers'], answer: 2, why: 'Encapsulation is about protecting rules. Public setters for every field actually break it.', step: 'encapsulation' },
    { q: 'Checkout calls `seat.hold()` and doesn\'t know about the 10-minute expiry inside it. Which idea is this?', options: ['Abstraction', 'Inheritance', 'Polymorphism', 'Composition'], answer: 0, why: 'Abstraction: callers know what a method does, not how. You can change the inside without touching them.', step: 'abstraction' },
    { q: 'Seats can be VIP, aisle and restricted-view, in any mix. What is the best design?', options: ['One subclass per mix', 'One Seat with a list of small rule objects', 'One big if/else in price()', 'Copy the Seat class for each type'], answer: 1, why: 'Composition: each option is a small part and a mix is a list. Subclasses grow as 2ⁿ.', step: 'composition' },
    { q: 'What is the "fragile base class" problem?', options: ['The parent class has too few methods', 'A change in the parent can silently break child classes', 'Child classes can\'t call the parent', 'Abstract classes can\'t be tested'], answer: 1, why: 'Children depend on the parent\'s insides. Fixing the parent can change their behaviour without any test of the parent noticing.', step: 'fragile-base' },
    { q: 'Each price rule has its own `apply()`. The seat calls `apply()` on all of them without checking their type. What is this called?', options: ['Encapsulation', 'Polymorphism', 'Inheritance', 'Overloading'], answer: 1, why: 'One call, many behaviours. It removes the switch on type.', step: 'polymorphism' },
    { q: 'Tests should never charge a real card. What lets checkout use a fake in tests?', options: ['Checkout depends on a PaymentGateway interface, and the fake is passed in', 'Checkout creates new StripeClient() itself', 'A global flag IS_TEST inside checkout', 'Copying checkout into a test version'], answer: 0, why: 'Depend on an interface and pass the real or fake one in. Checkout never changes.', step: 'interface' },
    { q: 'Stripe and PayPal gateways both need the same timeout, logging and error-mapping code. Where should it go?', options: ['In a PHP interface', 'In an abstract class they both extend, or a helper object they both use', 'Copied into both classes', 'In checkout'], answer: 1, why: 'An abstract class holds shared code and state; a shared helper (composition) works too. A PHP or TypeScript interface only lists methods.', step: 'abstract-class' },
    { q: 'A call to charge a card times out. What makes it safe to retry?', options: ['Wait 5 seconds first', 'Send the same idempotency key, so the provider returns the first result instead of charging again', 'Retry at most 3 times', 'Check the card balance first'], answer: 1, why: 'A timeout doesn\'t tell you whether the money moved. With the same idempotency key, a repeat gets the first answer, so the customer is charged once.', step: 'abstract-class' },
    { q: 'In Java, can an interface contain method code?', options: ['Never', 'Yes: default methods since Java 8, private helper methods since Java 9', 'Only static fields', 'Only in abstract interfaces'], answer: 1, why: 'Java 8 added default methods and Java 9 private ones. PHP and TypeScript interfaces still have no code.', step: 'abstract-class' },
    { code: { php: "$a = new Seat('A12');\n$b = $a;\n$b->hold('c-17');\n\necho $a->status();" }, q: '`Seat` has a public `status()` method that returns the status. What does this print?', options: ['free', 'held', 'An error', 'null'], answer: 1, why: '`$b = $a` copies the handle, not the object. Both names point to the same seat, so holding `$b` holds `$a` too.', step: 'objects' },
  ],
};
