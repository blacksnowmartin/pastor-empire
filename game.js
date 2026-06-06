// game.js

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.svg('pastor', 'assets/pastor.svg');
    this.load.svg('church1', 'assets/church1.svg');
    this.load.svg('church2', 'assets/church2.svg');
    this.load.svg('guitar', 'assets/guitar.svg');
    this.load.svg('microphone', 'assets/microphone.svg');
    this.load.svg('congregation', 'assets/congregation.svg');
  }

  create() {
    this.scene.start('MenuScene');
  }
}

class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.add.rectangle(450, 310, 840, 540, 0x0d1724, 0.95).setStrokeStyle(4, 0x4f93ff);
    this.add.text(450, 140, 'M-PRAISE TYCOON', {
      font: '56px Inter',
      fill: '#f8f9fa',
      stroke: '#2563eb',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(450, 220, 'Build a church. Buy instruments. Grow a congregation.', {
      font: '22px Inter',
      fill: '#cbd5e1'
    }).setOrigin(0.5);

    this.add.text(450, 260, 'Tap the pastor, upgrade offerings, and take your ministry to the next level.', {
      font: '18px Inter',
      fill: '#94a3b8'
    }).setOrigin(0.5);

    this.add.image(230, 380, 'pastor').setScale(1.2);
    this.add.image(670, 380, 'church1').setScale(1.25);

    const startButton = this.createButton(450, 470, 'Start Ministry');
    startButton.on('pointerdown', () => this.scene.start('GameScene'));
  }

  createButton(x, y, label) {
    const button = this.add.text(x, y, label, {
      font: '28px Inter',
      fill: '#ffffff',
      backgroundColor: '#2563eb',
      padding: { x: 22, y: 14 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    button.on('pointerover', () => button.setStyle({ fill: '#f8fafc', backgroundColor: '#1d4ed8' }));
    button.on('pointerout', () => button.setStyle({ fill: '#ffffff', backgroundColor: '#2563eb' }));
    return button;
  }
}

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init() {
    this.state = {
      offerings: 0,
      congregants: 55,
      churchLevel: 1,
      instrumentLevel: 0,
      marketingLevel: 0,
      pastorPower: 12,
      reputation: 1,
      nextExpansion: 1200,
      lastSaved: Date.now()
    };

    this.churchData = [
      { level: 1, name: 'Mabati Chapel', capacity: 75, incomeMultiplier: 1 },
      { level: 2, name: 'Town Assembly', capacity: 120, incomeMultiplier: 1.25 },
      { level: 3, name: 'Cathedral Tower', capacity: 190, incomeMultiplier: 1.5 },
      { level: 4, name: 'Empire Ministry', capacity: 280, incomeMultiplier: 1.8 }
    ];

    this.instrumentData = [
      { name: 'Acoustic Guitar', cost: 180, bonus: 2 },
      { name: 'Microphone', cost: 450, bonus: 4 },
      { name: 'Sound System', cost: 910, bonus: 8 },
      { name: 'Praise Band', cost: 1800, bonus: 16 }
    ];

    this.marketingData = [
      { name: 'Flyers', cost: 220, bonus: 8 },
      { name: 'Radio Promo', cost: 520, bonus: 18 },
      { name: 'Social Media', cost: 1080, bonus: 35 }
    ];
  }

  create() {
    this.loadState();

    this.add.rectangle(450, 310, 880, 580, 0x111b27, 0.9).setStrokeStyle(2, 0x4b5563);
    this.backgroundImage = this.add.image(450, 310, this.getChurchKey()).setScale(1.35);

    this.pastor = this.add.image(260, 420, 'pastor').setScale(1.05).setInteractive({ useHandCursor: true });
    this.pastor.on('pointerdown', () => this.addOfferings());
    this.pastor.on('pointerover', () => this.tweens.add({ targets: this.pastor, scale: 1.1, duration: 120, ease: 'Power1' }));
    this.pastor.on('pointerout', () => this.tweens.add({ targets: this.pastor, scale: 1.05, duration: 120, ease: 'Power1' }));

    this.ui = {
      title: this.add.text(40, 28, 'M-PRAISE TYCOON', { font: '30px Inter', fill: '#f8fafc' }),
      churchInfo: this.add.text(40, 68, '', { font: '20px Inter', fill: '#e2e8f0' }),
      offeringsText: this.add.text(40, 110, '', { font: '28px Inter', fill: '#fde047' }),
      congregantsText: this.add.text(40, 150, '', { font: '22px Inter', fill: '#93c5fd' }),
      powerText: this.add.text(40, 190, '', { font: '20px Inter', fill: '#a5f3fc' })
    };

    this.createActionPanel();
    this.createUpgradePanel();
    this.updateUI();

    this.time.addEvent({ delay: 1000, callback: this.passiveIncome, callbackScope: this, loop: true });
    this.time.addEvent({ delay: 15000, callback: this.growthEvent, callbackScope: this, loop: true });
    this.saveTimer = this.time.addEvent({ delay: 10000, callback: this.saveState, callbackScope: this, loop: true });
  }

  createActionPanel() {
    this.add.text(520, 40, 'Ministry Actions', { font: '24px Inter', fill: '#f8fafc' });
    this.add.text(520, 80, 'Tap the pastor to collect offering energy.', { font: '16px Inter', fill: '#cbd5e1' });
    this.offeringBoost = this.createButton(520, 120, 'Blessings +1').on('pointerdown', () => this.addOfferings());
    this.add.text(520, 180, 'Buy resources that grow attendance and giving.', { font: '16px Inter', fill: '#cbd5e1' });
  }

  createUpgradePanel() {
    const baseY = 250;
    this.add.text(520, baseY, 'Upgrades', { font: '24px Inter', fill: '#f8fafc' });
    this.instrumentButton = this.createButton(520, baseY + 60, '', 14).on('pointerdown', () => this.buyInstrument());
    this.marketingButton = this.createButton(520, baseY + 120, '', 14).on('pointerdown', () => this.buyMarketing());
    this.expandButton = this.createButton(520, baseY + 180, '', 14).on('pointerdown', () => this.expandChurch());
    this.saveText = this.add.text(520, baseY + 260, '', { font: '18px Inter', fill: '#bfdbfe' });
  }

  createButton(x, y, label, fontSize = 20) {
    const button = this.add.text(x, y, label, {
      font: `${fontSize}px Inter`,
      fill: '#ffffff',
      backgroundColor: '#2563eb',
      padding: { x: 18, y: 12 }
    }).setInteractive({ useHandCursor: true });

    button.on('pointerover', () => button.setStyle({ backgroundColor: '#1d4ed8' }));
    button.on('pointerout', () => button.setStyle({ backgroundColor: '#2563eb' }));
    return button;
  }

  addOfferings() {
    const bonus = Math.floor(this.state.pastorPower * this.state.reputation);
    this.state.offerings += bonus;
    this.createFloatingText(`+${bonus}`, this.pastor.x, this.pastor.y - 85, 0xffdd57);
    this.updateUI();
  }

  passiveIncome() {
    const income = Math.max(1, Math.floor(this.state.congregants * 0.42 * this.getChurchMultiplier()));
    this.state.offerings += income;
    this.updateUI();
  }

  growthEvent() {
    const gain = Math.floor(2 + this.state.reputation * 1.2);
    this.state.congregants += gain;
    this.createFloatingText(`+${gain} worshippers`, 680, 520, 0x86efac);
    this.updateUI();
  }

  buyInstrument() {
    const item = this.instrumentData[this.state.instrumentLevel];
    if (!item) return this.showTip('All instruments are in place.');
    if (this.state.offerings < item.cost) return this.showTip('Need more offerings.');
    this.state.offerings -= item.cost;
    this.state.instrumentLevel += 1;
    this.state.pastorPower += item.bonus;
    this.state.reputation += 0.08;
    this.createFloatingText(`+${item.bonus} power`, 680, 300, 0xfbbf24);
    this.updateUI();
  }

  buyMarketing() {
    const item = this.marketingData[this.state.marketingLevel];
    if (!item) return this.showTip('Your ministry is famous.');
    if (this.state.offerings < item.cost) return this.showTip('Need more offerings.');
    this.state.offerings -= item.cost;
    this.state.marketingLevel += 1;
    this.state.congregants += Math.floor(item.bonus * 2.6);
    this.state.reputation += 0.12;
    this.createFloatingText(`+${Math.floor(item.bonus * 2.6)} crowd`, 680, 340, 0x7dd3fc);
    this.updateUI();
  }

  expandChurch() {
    const next = this.churchData[this.state.churchLevel];
    if (!next) return this.showTip('Your empire is complete.');
    if (this.state.offerings < this.state.nextExpansion) return this.showTip('Save more offerings for expansion.');
    this.state.offerings -= this.state.nextExpansion;
    this.state.churchLevel += 1;
    this.state.congregants += Math.floor(next.capacity * 0.35);
    this.state.reputation += 0.2;
    this.backgroundImage.setTexture(this.getChurchKey());
    this.state.nextExpansion = Math.floor(this.state.nextExpansion * 2.2);
    this.createFloatingText('New church built!', 450, 250, 0x93c5fd);
    this.updateUI();
  }

  getChurchKey() {
    return this.state.churchLevel > 1 ? 'church2' : 'church1';
  }

  getChurchMultiplier() {
    return this.churchData[this.state.churchLevel - 1]?.incomeMultiplier || 1;
  }

  updateUI() {
    const church = this.churchData[this.state.churchLevel - 1] || this.churchData[0];
    this.ui.churchInfo.setText(`Current church: ${church.name} (Level ${this.state.churchLevel})`);
    this.ui.offeringsText.setText(`Offerings: ${Math.floor(this.state.offerings)}`);
    this.ui.congregantsText.setText(`Attendance: ${this.state.congregants}`);
    this.ui.powerText.setText(`Tap power: ${Math.floor(this.state.pastorPower)}  |  Reputation: ${this.state.reputation.toFixed(2)}`);

    const nextInstrument = this.instrumentData[this.state.instrumentLevel];
    const nextMarketing = this.marketingData[this.state.marketingLevel];
    this.instrumentButton.setText(nextInstrument ? `Buy ${nextInstrument.name} (${nextInstrument.cost})` : 'Instruments maxed');
    this.marketingButton.setText(nextMarketing ? `Promote with ${nextMarketing.name} (${nextMarketing.cost})` : 'Marketing maxed');
    this.expandButton.setText(`Expand to level ${this.state.churchLevel + 1} (${this.state.nextExpansion})`);
    this.saveText.setText('Progress autosaves every 10 seconds');
  }

  createFloatingText(text, x, y, color) {
    const floating = this.add.text(x, y, text, { font: '24px Inter', fill: '#ffffff' }).setOrigin(0.5);
    floating.setStroke('#000000', 4);
    this.tweens.add({ targets: floating, y: y - 90, alpha: 0, duration: 1400, ease: 'Power1', onComplete: () => floating.destroy() });
  }

  showTip(message) {
    if (this.tipText) this.tipText.destroy();
    this.tipText = this.add.text(680, 530, message, { font: '18px Inter', fill: '#fde68a' }).setOrigin(0.5);
    this.time.addEvent({ delay: 2200, callback: () => { if (this.tipText) this.tipText.destroy(); }, callbackScope: this });
  }

  saveState() {
    localStorage.setItem('mpraise-tycoon', JSON.stringify(this.state));
    this.state.lastSaved = Date.now();
  }

  loadState() {
    try {
      const raw = localStorage.getItem('mpraise-tycoon');
      if (!raw) return;
      const saved = JSON.parse(raw);
      this.state = { ...this.state, ...saved };
      this.state.offerings = Math.max(0, this.state.offerings);
      this.state.congregants = Math.max(10, this.state.congregants);
    } catch (err) {
      console.warn('Could not load save data', err);
    }
  }
}

const config = {
  type: Phaser.AUTO,
  width: 900,
  height: 620,
  backgroundColor: '#111b27',
  scene: [BootScene, MenuScene, GameScene]
};

const game = new Phaser.Game(config);
