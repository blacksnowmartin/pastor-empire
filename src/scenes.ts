import Phaser from 'phaser'

const saveKey = 'pastor-empire-save'

interface GameState {
  offerings: number
  congregants: number
  anointing: number
  churchLevel: number
  instrumentLevel: number
  marketingLevel: number
  reputation: number
  nextExpansionCost: number
  lastSaved: number
}

const churchStages = [
  { name: 'Mabati Chapel', capacity: 60, income: 1, asset: 'church1' },
  { name: 'Semi-Permanent Church', capacity: 110, income: 1.3, asset: 'church2' },
  { name: 'Full Auditorium', capacity: 200, income: 1.6, asset: 'church3' },
  { name: 'Mega Cathedral', capacity: 320, income: 2.0, asset: 'church4' }
]

const instruments = [
  { name: 'Drum Kit', cost: 200, power: 3 },
  { name: 'Keyboard', cost: 520, power: 6 },
  { name: 'Guitar', cost: 1150, power: 12 },
  { name: 'Full Band', cost: 2600, power: 28 }
]

const marketing = [
  { name: 'Ushers', cost: 180, crowd: 12 },
  { name: 'Choir Director', cost: 430, crowd: 24 },
  { name: 'Prophet Interns', cost: 980, crowd: 45 },
  { name: 'Cameraman', cost: 2200, crowd: 90 }
]

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload() {
    this.load.svg('sky', 'assets/sky.svg')
    this.load.svg('pastor', 'assets/pastor.svg')
    this.load.svg('church1', 'assets/church1.svg')
    this.load.svg('church2', 'assets/church2.svg')
    this.load.svg('church3', 'assets/church3.svg')
    this.load.svg('church4', 'assets/church4.svg')
    this.load.svg('button', 'assets/button.svg')
    this.load.svg('panel', 'assets/panel.svg')
    this.load.svg('gold', 'assets/gold.svg')
  }

  create() {
    this.scene.start('MenuScene')
  }
}

export class MenuScene extends Phaser.Scene {
  create() {
    this.add.rectangle(480, 320, 920, 620, 0x101824)
    this.add.text(480, 120, 'Pastor Empire', { fontSize: '56px', color: '#f8fafc', fontFamily: 'Arial' }).setOrigin(0.5)
    this.add.text(480, 180, 'Blessings & Buildings', { fontSize: '28px', color: '#facc15', fontFamily: 'Arial' }).setOrigin(0.5)
    this.add.text(480, 230, 'Tap the pastor, grow your church, dodge power outages, and build a holy empire.', { fontSize: '18px', color: '#cbd5e1', align: 'center', wordWrap: { width: 760 } }).setOrigin(0.5)

    const start = this.add.text(480, 340, 'Start Ministry', { fontSize: '32px', color: '#ffffff', backgroundColor: '#2563eb', padding: { x: 24, y: 14 } }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    start.on('pointerdown', () => this.scene.start('GameScene'))

    this.add.text(480, 420, 'A humorous Kenyan church idle/clicker sim', { fontSize: '18px', color: '#94a3b8' }).setOrigin(0.5)
  }
}

export class GameScene extends Phaser.Scene {
  state: GameState
  ui: Record<string, Phaser.GameObjects.Text>
  pastor!: Phaser.GameObjects.Image
  background!: Phaser.GameObjects.Image
  saveEvent!: Phaser.Time.TimerEvent

  constructor() {
    super('GameScene')
    this.state = {
      offerings: 0,
      congregants: 50,
      anointing: 1,
      churchLevel: 0,
      instrumentLevel: 0,
      marketingLevel: 0,
      reputation: 1,
      nextExpansionCost: 900,
      lastSaved: Date.now()
    }
    this.ui = {}
  }

  create() {
    this.loadState()
    this.add.rectangle(480, 320, 920, 620, 0x0d1724)
    this.background = this.add.image(480, 320, churchStages[this.state.churchLevel].asset).setScale(0.95)
    this.pastor = this.add.image(300, 410, 'pastor').setScale(1.05).setInteractive({ useHandCursor: true })
    this.pastor.on('pointerdown', () => this.collectOfferings())

    const panel = this.add.image(740, 340, 'panel').setScale(0.92)
    panel.setAlpha(0.92)

    this.ui.title = this.add.text(60, 40, 'M-Praise Tycoon', { fontSize: '36px', color: '#f8fafc', fontFamily: 'Arial' })
    this.ui.offerings = this.add.text(60, 100, '', { fontSize: '28px', color: '#fde047', fontFamily: 'Arial' })
    this.ui.attendance = this.add.text(60, 140, '', { fontSize: '22px', color: '#93c5fd', fontFamily: 'Arial' })
    this.ui.level = this.add.text(60, 180, '', { fontSize: '22px', color: '#a5f3fc', fontFamily: 'Arial' })
    this.ui.status = this.add.text(60, 220, '', { fontSize: '18px', color: '#cbd5e1', fontFamily: 'Arial' })

    this.ui.tip = this.add.text(480, 560, '', { fontSize: '20px', color: '#fde68a', fontFamily: 'Arial' }).setOrigin(0.5)

    this.createButtons()
    this.updateUI()

    this.time.addEvent({ delay: 1000, callback: this.givePassiveIncome, callbackScope: this, loop: true })
    this.time.addEvent({ delay: 18000, callback: this.randomEvent, callbackScope: this, loop: true })
    this.saveEvent = this.time.addEvent({ delay: 10000, callback: this.saveState, callbackScope: this, loop: true })
  }

  createButtons() {
    this.createActionButton(540, 120, 'Preach & Collect', () => this.collectOfferings())
    this.createActionButton(540, 190, 'Open Shop', () => this.scene.start('ShopScene'))
    this.createActionButton(540, 260, 'Events Board', () => this.scene.start('EventsScene'))
    this.createActionButton(540, 330, 'Build Next Level', () => this.tryExpand())
    this.createActionButton(540, 400, 'Premium Anointing Pass', () => this.showTip('Coming soon: No ads, 2x earnings, designer suits.'))
  }

  createActionButton(x: number, y: number, label: string, callback: () => void) {
    const btn = this.add.text(x, y, label, {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#2563eb',
      padding: { x: 14, y: 12 },
      fontFamily: 'Arial'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    btn.on('pointerover', () => btn.setStyle({ backgroundColor: '#1d4ed8' }))
    btn.on('pointerout', () => btn.setStyle({ backgroundColor: '#2563eb' }))
    btn.on('pointerdown', callback)
    return btn
  }

  collectOfferings() {
    const amount = Math.floor(8 * this.state.anointing + this.state.reputation * 1.5)
    this.state.offerings += amount
    this.showFloatingText(`+${amount} KSh`, this.pastor.x, this.pastor.y - 100, '#ffeb3b')
    this.tweenPastor()
    this.updateUI()
  }

  givePassiveIncome() {
    const income = Math.max(1, Math.floor(this.state.congregants * 0.35 * churchStages[this.state.churchLevel].income))
    this.state.offerings += income
    this.showFloatingText(`+${income}`, 540, 520, '#34d399')
    this.updateUI()
  }

  randomEvent() {
    const roll = Phaser.Math.Between(1, 100)
    if (roll < 30) {
      this.state.offerings += 180
      this.showTip('Miracle Monday! Extra offerings poured in.')
    } else if (roll < 55) {
      const loss = Math.floor(this.state.offerings * 0.12)
      this.state.offerings = Math.max(0, this.state.offerings - loss)
      this.showTip('M-Pesa network down! Offerings delayed.')
    } else if (roll < 75) {
      this.state.congregants += 15
      this.showTip('Guest prophet visit! Attendance spikes.')
    } else {
      this.showTip('Power outage! Service continues in the dark.')
    }
    this.updateUI()
  }

  tryExpand() {
    const nextStage = churchStages[this.state.churchLevel + 1]
    if (!nextStage) {
      return this.showTip('You already built the Mega Cathedral.')
    }
    if (this.state.offerings < this.state.nextExpansionCost) {
      return this.showTip('Need more offerings for the next church stage.')
    }
    this.state.offerings -= this.state.nextExpansionCost
    this.state.churchLevel += 1
    this.state.congregants += Math.floor(nextStage.capacity * 0.45)
    this.state.anointing += 0.12
    this.state.reputation += 0.18
    this.state.nextExpansionCost = Math.floor(this.state.nextExpansionCost * 2.4)
    this.background.setTexture(nextStage.asset)
    this.showTip(`Upgraded to ${nextStage.name}!`)
    this.updateUI()
  }

  updateUI() {
    const stage = churchStages[this.state.churchLevel]
    this.ui.offerings.setText(`Offerings: ${Math.floor(this.state.offerings)} KSh`)
    this.ui.attendance.setText(`Attendance: ${this.state.congregants}`)
    this.ui.level.setText(`Church: ${stage.name} | Next upgrade: ${this.state.nextExpansionCost} KSh`)
    this.ui.status.setText(`Anointing Level: ${this.state.anointing.toFixed(1)} | Reputation: ${this.state.reputation.toFixed(2)}`)
  }

  showFloatingText(text: string, x: number, y: number, color: string) {
    const floating = this.add.text(x, y, text, { fontSize: '24px', color, fontFamily: 'Arial' }).setOrigin(0.5)
    floating.setStroke('#000000', 4)
    this.tweens.add({ targets: floating, y: y - 90, alpha: 0, duration: 1400, ease: 'Power1', onComplete: () => floating.destroy() })
  }

  showTip(message: string) {
    this.ui.tip.setText(message)
    this.time.addEvent({ delay: 2200, callback: () => { if (this.ui.tip) this.ui.tip.setText('') }, callbackScope: this })
  }

  tweenPastor() {
    this.tweens.add({ targets: this.pastor, scale: 1.15, duration: 120, yoyo: true, ease: 'Power1' })
  }

  saveState() {
    localStorage.setItem(saveKey, JSON.stringify(this.state))
    this.state.lastSaved = Date.now()
  }

  loadState() {
    const raw = localStorage.getItem(saveKey)
    if (!raw) return
    try {
      const saved = JSON.parse(raw) as Partial<GameState>
      this.state = { ...this.state, ...saved }
    } catch {
      // ignore invalid save
    }
  }
}

export class ShopScene extends Phaser.Scene {
  constructor() {
    super('ShopScene')
  }

  create() {
    this.add.rectangle(480, 320, 920, 620, 0x101824)
    this.add.text(480, 80, 'Shop & Ministry Staff', { fontSize: '42px', color: '#f8fafc', fontFamily: 'Arial' }).setOrigin(0.5)
    this.add.text(480, 130, 'Buy instruments and hire helpers to grow offerings.', { fontSize: '18px', color: '#cbd5e1', align: 'center', wordWrap: { width: 760 } }).setOrigin(0.5)

    let y = 210
    this.add.text(120, y - 40, 'Instruments', { fontSize: '24px', color: '#f8fafc', fontFamily: 'Arial' })
    instruments.forEach((item) => {
      this.add.text(240, y, `${item.name} - ${item.cost} KSh`, { fontSize: '22px', color: '#ffffff', fontFamily: 'Arial' })
      const button = this.add.text(720, y, 'Buy', { fontSize: '20px', color: '#ffffff', backgroundColor: '#2563eb', padding: { x: 10, y: 8 }, fontFamily: 'Arial' }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      button.on('pointerdown', () => this.buyItem(item))
      y += 70
    })

    y += 20
    this.add.text(120, y - 40, 'Hire Helpers', { fontSize: '24px', color: '#f8fafc', fontFamily: 'Arial' })
    marketing.forEach((item) => {
      this.add.text(240, y, `${item.name} - ${item.cost} KSh`, { fontSize: '22px', color: '#ffffff', fontFamily: 'Arial' })
      const button = this.add.text(720, y, 'Hire', { fontSize: '20px', color: '#ffffff', backgroundColor: '#2563eb', padding: { x: 10, y: 8 }, fontFamily: 'Arial' }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      button.on('pointerdown', () => this.hireHelper(item))
      y += 70
    })

    this.add.text(480, 530, 'Back to ministry', { fontSize: '20px', color: '#ffffff', backgroundColor: '#2563eb', padding: { x: 18, y: 12 }, fontFamily: 'Arial' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.scene.start('GameScene'))
  }

  buyItem(item: { name: string; cost: number; power: number }) {
    const game = this.scene.get('GameScene') as GameScene
    if (game.state.offerings < item.cost) return game.showTip('Need more offerings to buy that item.')
    game.state.offerings -= item.cost
    game.state.instrumentLevel += 1
    game.state.reputation += 0.09
    game.state.anointing += 0.08
    game.state.congregants += Math.floor(item.power * 4)
    game.showTip(`${item.name} added to your praise production.`)
    game.updateUI()
    game.saveState()
  }

  hireHelper(item: { name: string; cost: number; crowd: number }) {
    const game = this.scene.get('GameScene') as GameScene
    if (game.state.offerings < item.cost) return game.showTip('Need more offerings to hire that helper.')
    game.state.offerings -= item.cost
    game.state.marketingLevel += 1
    game.state.congregants += item.crowd
    game.state.reputation += 0.1
    game.state.anointing += 0.05
    game.showTip(`${item.name} is now part of the ministry.`)
    game.updateUI()
    game.saveState()
  }
}

export class EventsScene extends Phaser.Scene {
  create() {
    this.add.rectangle(480, 320, 920, 620, 0x101824)
    this.add.text(480, 80, 'Holy Events', { fontSize: '42px', color: '#f8fafc', fontFamily: 'Arial' }).setOrigin(0.5)
    const events = [
      'Miracle Monday: Extra offerings arrive',
      'Power outage: service keeps going',
      'Viral praise challenge: crowd boost',
      'Guest celebrity pastor: reputation rise'
    ]

    events.forEach((label, index) => {
      this.add.text(120, 160 + index * 70, label, { fontSize: '24px', color: '#ffffff', fontFamily: 'Arial' })
    })

    this.add.text(480, 540, 'Back to ministry', { fontSize: '20px', color: '#ffffff', backgroundColor: '#2563eb', padding: { x: 18, y: 12 }, fontFamily: 'Arial' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.scene.start('GameScene'))
  }
}
