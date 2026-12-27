import Phaser from 'phaser'

export const SAVE_KEY = 'pastor-empire-save-v2'

interface GameState {
  offerings: number
  members: number
  influence: number
  faith: number
  stageLevel: number
  sermonLevel: number
  teamLevel: number
  outreachLevel: number
  legacyLevel: number
  streak: number
  lastSaved: number
  lastSeen: number
  missionsClaimed: string[]
}

interface StageConfig {
  name: string
  subtitle: string
  capacity: number
  cost: number
  income: number
  asset: string
}

const stages: StageConfig[] = [
  { name: 'Mabati Chapel', subtitle: 'The humble beginning', capacity: 80, cost: 0, income: 1, asset: 'church1' },
  { name: 'Community Assembly', subtitle: 'Room for every family', capacity: 180, cost: 2400, income: 1.25, asset: 'church2' },
  { name: 'City Auditorium', subtitle: 'A light across the city', capacity: 420, cost: 12000, income: 1.65, asset: 'church3' },
  { name: 'Covenant Cathedral', subtitle: 'A kingdom landmark', capacity: 1000, cost: 48000, income: 2.2, asset: 'church4' }
]

const gameAssets = {
  pastorIdle: new URL('../assets/Pastor_in_relaxed_idle_stance_78b80e01.png', import.meta.url).href,
  pastorPreaching: new URL('../assets/Pastor_preaching_with_raised_hand_860fc4a2.png', import.meta.url).href,
  congregation: new URL('../assets/Church_members_worshipping_together_3e416b85.png', import.meta.url).href,
  worshipTeam: new URL('../assets/Church_worship_team_singing_and_8fcc28ae.png', import.meta.url).href,
  church1: new URL('../assets/Small_corrugated_metal_chapel_9674db7a.jpg', import.meta.url).href,
  church2: new URL('../assets/Church_building_game_environment…_11de7e50.jpg', import.meta.url).href,
  church3: new URL('../assets/Church_building_in_urban_neighbo…_c4bc0869.jpg', import.meta.url).href,
  church4: new URL('../assets/Modern_Kenyan_church_illustratio…_ab8e30c9.jpg', import.meta.url).href
}

const upgradeDefinitions = [
  { key: 'sermon', name: 'Sermon Craft', detail: 'Increase every offering collected', baseCost: 180, icon: '✦' },
  { key: 'team', name: 'Worship Team', detail: 'Strengthen automatic giving', baseCost: 420, icon: '♫' },
  { key: 'outreach', name: 'Community Outreach', detail: 'Grow membership every minute', baseCost: 760, icon: '⌂' },
  { key: 'legacy', name: 'Legacy Fund', detail: 'Boost all ministry income', baseCost: 1800, icon: '◆' }
] as const

const defaultState = (): GameState => ({
  offerings: 120,
  members: 48,
  influence: 1,
  faith: 1,
  stageLevel: 0,
  sermonLevel: 0,
  teamLevel: 0,
  outreachLevel: 0,
  legacyLevel: 0,
  streak: 1,
  lastSaved: Date.now(),
  lastSeen: Date.now(),
  missionsClaimed: []
})

export function formatNumber(value: number): string {
  if (value < 1000) return Math.floor(value).toLocaleString()
  const units = ['K', 'M', 'B', 'T']
  let scaled = value
  let unit = -1
  while (scaled >= 1000 && unit < units.length - 1) {
    scaled /= 1000
    unit++
  }
  return `${scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2)}${units[unit]}`
}

export function loadState(): GameState {
  const fresh = defaultState()
  try {
    const stored = localStorage.getItem(SAVE_KEY)
    if (!stored) return fresh
    const parsed = JSON.parse(stored) as Partial<GameState>
    const merged = { ...fresh, ...parsed }
    merged.offerings = Math.max(0, Number(merged.offerings) || 0)
    merged.members = Math.max(10, Number(merged.members) || 10)
    merged.influence = Math.max(1, Number(merged.influence) || 1)
    merged.faith = Math.max(1, Number(merged.faith) || 1)
    merged.stageLevel = Math.min(stages.length - 1, Math.max(0, Number(merged.stageLevel) || 0))
    merged.missionsClaimed = Array.isArray(merged.missionsClaimed) ? merged.missionsClaimed : []
    return merged
  } catch {
    return fresh
  }
}

export function saveState(state: GameState): void {
  state.lastSaved = Date.now()
  state.lastSeen = Date.now()
  localStorage.setItem(SAVE_KEY, JSON.stringify(state))
}

export function resetState(): GameState {
  const state = defaultState()
  saveState(state)
  return state
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload(): void {
    this.load.image('pastorIdle', gameAssets.pastorIdle)
    this.load.image('pastorPreaching', gameAssets.pastorPreaching)
    this.load.image('congregation', gameAssets.congregation)
    this.load.image('worshipTeam', gameAssets.worshipTeam)
    this.load.image('church1', gameAssets.church1)
    this.load.image('church2', gameAssets.church2)
    this.load.image('church3', gameAssets.church3)
    this.load.image('church4', gameAssets.church4)
  }

  create(): void {
    this.scene.start('MenuScene')
  }
}

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene')
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#09111f')
    this.add.rectangle(640, 360, 1280, 720, 0x09111f)

    const glow = this.add.graphics()
    glow.fillStyle(0x1d3f66, 0.42)
    glow.fillCircle(990, 300, 320)
    glow.fillStyle(0xd7a84b, 0.08)
    glow.fillCircle(990, 300, 220)

    this.add.image(955, 390, 'church2').setDisplaySize(720, 540).setAlpha(0.9)
    this.add.image(940, 510, 'pastorIdle').setScale(0.55)

    this.add.text(72, 72, 'PASTOR EMPIRE', {
      fontFamily: 'Georgia, serif', fontSize: '68px', color: '#f7f1df', fontStyle: 'bold'
    })
    this.add.rectangle(72, 154, 86, 4, 0xd4ad54).setOrigin(0, 0.5)
    this.add.text(72, 182, 'BUILD A MINISTRY. INSPIRE A CITY.', {
      fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#d4ad54', letterSpacing: 3
    })
    this.add.text(72, 230, 'Lead with purpose. Grow with wisdom.\nCreate a legacy that reaches beyond walls.', {
      fontFamily: 'Arial, sans-serif', fontSize: '27px', color: '#dce7f2', lineSpacing: 10
    })

    const state = loadState()
    const continueButton = this.createMenuButton(72, 400, state.offerings > 120 || state.members > 48 ? 'CONTINUE MINISTRY' : 'BEGIN THE JOURNEY')
    continueButton.on('pointerdown', () => this.scene.start('GameScene'))

    const newButton = this.createMenuButton(72, 474, 'NEW MINISTRY', false)
    newButton.on('pointerdown', () => {
      resetState()
      this.scene.start('GameScene')
    })

    this.add.text(72, 650, 'Local save • No account required', {
      fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#71839a'
    })

    const hasSave = localStorage.getItem(SAVE_KEY)
    if (hasSave) {
      this.add.text(72, 620, `Last session: ${formatNumber(state.offerings)} KSh  •  ${formatNumber(state.members)} members`, {
        fontFamily: 'Arial, sans-serif', fontSize: '16px', color: '#9fb0c3'
      })
    }
  }

  private createMenuButton(x: number, y: number, label: string, primary = true): Phaser.GameObjects.Container {
    const container = this.add.container(x, y)
    const bg = this.add.rectangle(0, 0, 284, 58, primary ? 0xd4ad54 : 0x13243a, 1)
      .setStrokeStyle(1, primary ? 0xf0d58e : 0x35516f)
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif', fontSize: '16px', color: primary ? '#172033' : '#dce7f2', fontStyle: 'bold', letterSpacing: 1
    }).setOrigin(0.5)
    container.add([bg, text]).setSize(284, 58).setInteractive({ useHandCursor: true })
    container.on('pointerover', () => {
      bg.setFillStyle(primary ? 0xe4c36f : 0x1a304a)
      container.setScale(1.02)
    })
    container.on('pointerout', () => {
      bg.setFillStyle(primary ? 0xd4ad54 : 0x13243a)
      container.setScale(1)
    })
    return container
  }
}

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene')
  }

  private state!: GameState
  private toastText?: Phaser.GameObjects.Text
  private statTexts: Record<string, Phaser.GameObjects.Text> = {}
  private stageImage?: Phaser.GameObjects.Image
  private pastor?: Phaser.GameObjects.Image
  private worshipTeam?: Phaser.GameObjects.Image
  private upgradeCards: Phaser.GameObjects.Container[] = []

  create(): void {
    this.state = loadState()
    this.applyOfflineProgress()
    this.cameras.main.setBackgroundColor('#0b1524')

    this.addHeader()
    this.addStageScene()
    this.addRightPanel()
    this.addBottomNavigation()
    this.updateAllUI()

    this.time.addEvent({ delay: 1000, callback: () => this.passiveTick(), callbackScope: this, loop: true })
    this.time.addEvent({ delay: 15000, callback: () => this.growthTick(), callbackScope: this, loop: true })
  }

  shutdown(): void {
    saveState(this.state)
  }

  private addHeader(): void {
    this.add.rectangle(640, 54, 1280, 108, 0x09111f).setOrigin(0.5)
    this.add.text(42, 28, 'PASTOR EMPIRE', {
      fontFamily: 'Georgia, serif', fontSize: '25px', color: '#f7f1df', fontStyle: 'bold'
    })
    this.add.text(43, 58, 'MINISTRY DASHBOARD', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#d4ad54', letterSpacing: 2
    })

    const statDefinitions = [
      { key: 'offerings', label: 'OFFERINGS', x: 405, color: '#efc85a' },
      { key: 'members', label: 'MEMBERS', x: 625, color: '#8ed1bd' },
      { key: 'influence', label: 'INFLUENCE', x: 845, color: '#83b7df' }
    ]

    statDefinitions.forEach((stat) => {
      this.add.text(stat.x, 25, stat.label, {
        fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#7f91a7', letterSpacing: 1.5
      }).setOrigin(0.5, 0)
      this.statTexts[stat.key] = this.add.text(stat.x, 49, '0', {
        fontFamily: 'Arial, sans-serif', fontSize: '24px', color: stat.color, fontStyle: 'bold'
      }).setOrigin(0.5, 0)
    })

    const menu = this.add.text(1195, 46, 'MENU', {
      fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#9fb0c3', letterSpacing: 1.5,
      backgroundColor: '#13243a', padding: { x: 15, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    menu.on('pointerdown', () => this.scene.start('MenuScene'))
  }

  private addStageScene(): void {
    this.add.rectangle(420, 395, 760, 540, 0x101e30).setOrigin(0.5)

    const stage = stages[this.state.stageLevel]
    this.stageImage = this.add.image(420, 395, stage.asset).setDisplaySize(720, 540)
    this.worshipTeam = this.add.image(650, 480, 'worshipTeam')
      .setDisplaySize(300, 169)
      .setVisible(this.state.teamLevel > 0)
    this.add.image(650, 500, 'congregation').setDisplaySize(300, 169)

    this.add.rectangle(42, 126, 754, 54, 0x0b1524, 0.92)
      .setOrigin(0)
      .setStrokeStyle(1, 0x1f3550)
    this.statTexts.stageName = this.add.text(64, 142, stage.name.toUpperCase(), {
      fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#f7f1df', fontStyle: 'bold', letterSpacing: 1
    })
    this.statTexts.stageSubtitle = this.add.text(64, 166, stage.subtitle, {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#91a4ba'
    })

    this.pastor = this.add.image(280, 420, 'pastorIdle').setScale(0.5)
      .setInteractive(new Phaser.Geom.Rectangle(540, 20, 330, 730), Phaser.Geom.Rectangle.Contains)
    this.pastor.input!.cursor = 'pointer'
    this.pastor.on('pointerdown', () => this.collectOfferings())

    const preach = this.add.container(450, 540)
    const preachBg = this.add.ellipse(0, 0, 230, 74, 0xd4ad54)
      .setStrokeStyle(2, 0xf0d58e)
    const preachTitle = this.add.text(0, -10, 'PREACH', {
      fontFamily: 'Georgia, serif', fontSize: '21px', color: '#172033', fontStyle: 'bold', letterSpacing: 2
    }).setOrigin(0.5)
    const preachValue = this.add.text(0, 15, '', {
      fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#4a4228', fontStyle: 'bold'
    }).setOrigin(0.5)
    preach.add([preachBg, preachTitle, preachValue]).setSize(230, 74).setInteractive({ useHandCursor: true })
    this.statTexts.collectAmount = preachValue
    preach.on('pointerdown', () => this.collectOfferings())
    preach.on('pointerover', () => {
      preachBg.setFillStyle(0xe4c36f)
      preach.setScale(1.04)
    })
    preach.on('pointerout', () => {
      preachBg.setFillStyle(0xd4ad54)
      preach.setScale(1)
    })

    this.add.text(64, 620, 'TAP THE PASTOR OR PRESS PREACH', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#71839a', letterSpacing: 1.5
    })
  }

  private addRightPanel(): void {
    this.add.rectangle(1040, 395, 400, 540, 0x101e30).setOrigin(0.5)
    this.add.text(864, 144, 'MINISTRY UPGRADES', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#f7f1df', fontStyle: 'bold', letterSpacing: 1.5
    })

    let y = 194
    upgradeDefinitions.forEach((upgrade) => {
      const level = this.getUpgradeLevel(upgrade.key)
      const cost = this.getUpgradeCost(upgrade.key)
      const card = this.createUpgradeCard(1040, y, upgrade.name, upgrade.detail, upgrade.icon, cost, level, upgrade.key)
      this.upgradeCards.push(card)
      y += 92
    })

    const stageNext = stages[this.state.stageLevel + 1]
    const cost = stageNext?.cost ?? 0
    const expand = this.createActionCard(1040, 584, stageNext ? `EXPAND TO ${stageNext.name.toUpperCase()}` : 'EMPIRE COMPLETE', stageNext ? `${formatNumber(cost)} KSh` : 'ALL STAGES BUILT', () => this.expandChurch())
    this.upgradeCards.push(expand)
  }

  private createUpgradeCard(x: number, y: number, name: string, detail: string, icon: string, cost: number, level: number, key: string): Phaser.GameObjects.Container {
    const container = this.add.container(x, y)
    const bg = this.add.rectangle(0, 0, 352, 78, 0x15263b).setStrokeStyle(1, 0x294157)
    const iconBox = this.add.rectangle(-148, 0, 46, 46, 0x213a50).setStrokeStyle(1, 0x3b5b73)
    const iconText = this.add.text(-148, 0, icon, { fontFamily: 'Arial, sans-serif', fontSize: '21px', color: '#d4ad54' }).setOrigin(0.5)
    const title = this.add.text(-112, -18, name, { fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#f1f5f9', fontStyle: 'bold' })
    const desc = this.add.text(-112, 6, detail, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#8294a7' })
    const levelText = this.add.text(-112, 26, `LV. ${level}`, { fontFamily: 'Arial, sans-serif', fontSize: '10px', color: '#d4ad54', letterSpacing: 1 })
    const buy = this.add.rectangle(124, 0, 88, 42, 0x1f3b55).setStrokeStyle(1, 0x3f6682)
    const costText = this.add.text(124, 0, `${formatNumber(cost)} KSh`, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#cfe0ef', fontStyle: 'bold' }).setOrigin(0.5)
    container.add([bg, iconBox, iconText, title, desc, levelText, buy, costText]).setSize(352, 78).setInteractive({ useHandCursor: true })
    container.on('pointerdown', () => this.buyUpgrade(key))
    container.on('pointerover', () => { bg.setFillStyle(0x1a3046); container.setScale(1.015) })
    container.on('pointerout', () => { bg.setFillStyle(0x15263b); container.setScale(1) })
    container.setData({ costText, type: 'upgrade', key })
    return container
  }

  private createActionCard(x: number, y: number, title: string, value: string, callback: () => void): Phaser.GameObjects.Container {
    const container = this.add.container(x, y)
    const bg = this.add.rectangle(0, 0, 352, 58, 0xd4ad54).setStrokeStyle(1, 0xf0d58e)
    const titleText = this.add.text(-150, 0, title, { fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#172033', fontStyle: 'bold' }).setOrigin(0, 0.5)
    const valueText = this.add.text(150, 0, value, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#172033', fontStyle: 'bold' }).setOrigin(1, 0.5)
    container.add([bg, titleText, valueText]).setSize(352, 58).setInteractive({ useHandCursor: true })
    container.on('pointerdown', callback)
    container.on('pointerover', () => { bg.setFillStyle(0xe4c36f); container.setScale(1.015) })
    container.on('pointerout', () => { bg.setFillStyle(0xd4ad54); container.setScale(1) })
    container.setData({ valueText, type: 'expand' })
    return container
  }

  private addBottomNavigation(): void {
    this.add.rectangle(640, 668, 1280, 104, 0x09111f).setOrigin(0.5)
    const items = [
      { label: 'MINISTRY', icon: '◆', active: true, callback: () => undefined },
      { label: 'MISSIONS', icon: '✓', active: false, callback: () => this.scene.start('MissionsScene') },
      { label: 'LEGACY', icon: '∞', active: false, callback: () => this.scene.start('LegacyScene') }
    ]
    items.forEach((item, index) => {
      const x = 530 + index * 110
      const container = this.add.container(x, 680)
      const icon = this.add.text(0, -12, item.icon, { fontFamily: 'Arial, sans-serif', fontSize: '20px', color: item.active ? '#d4ad54' : '#71839a' }).setOrigin(0.5)
      const label = this.add.text(0, 14, item.label, { fontFamily: 'Arial, sans-serif', fontSize: '9px', color: item.active ? '#d4ad54' : '#71839a', letterSpacing: 1 }).setOrigin(0.5)
      container.add([icon, label]).setSize(92, 54).setInteractive({ useHandCursor: true })
      container.on('pointerdown', item.callback)
    })
  }

  private getUpgradeLevel(key: string): number {
    if (key === 'sermon') return this.state.sermonLevel
    if (key === 'team') return this.state.teamLevel
    if (key === 'outreach') return this.state.outreachLevel
    return this.state.legacyLevel
  }

  private getUpgradeCost(key: string): number {
    const level = this.getUpgradeLevel(key)
    const base = key === 'sermon' ? 180 : key === 'team' ? 420 : key === 'outreach' ? 760 : 1800
    return Math.floor(base * Math.pow(1.75, level))
  }

  private buyUpgrade(key: string): void {
    const cost = this.getUpgradeCost(key)
    if (this.state.offerings < cost) {
      this.showToast('Not enough offerings yet')
      return
    }
    this.state.offerings -= cost
    if (key === 'sermon') this.state.sermonLevel++
    if (key === 'team') this.state.teamLevel++
    if (key === 'outreach') this.state.outreachLevel++
    if (key === 'legacy') this.state.legacyLevel++
    this.state.influence += 0.08
    this.showToast('Upgrade complete')
    this.updateAllUI()
    saveState(this.state)
  }

  private collectOfferings(): void {
    const amount = Math.floor((14 + this.state.sermonLevel * 8) * (1 + this.state.faith * 0.04) * (1 + this.state.legacyLevel * 0.12))
    this.state.offerings += amount
    this.state.faith = Math.min(100, this.state.faith + 0.02)
    if (this.pastor) {
      this.tweens.killTweensOf(this.pastor)
      this.pastor.setTexture('pastorPreaching').setScale(0.5)
      this.tweens.add({
        targets: this.pastor,
        scale: 0.53,
        y: 416,
        duration: 100,
        yoyo: true,
        ease: 'Sine.Out',
        onComplete: () => this.pastor?.setTexture('pastorIdle')
      })
    }
    this.createFloat(`+${formatNumber(amount)} KSh`, this.pastor?.x ?? 280, (this.pastor?.y ?? 530) - 80, '#efc85a')
    this.updateAllUI()
  }

  private passiveTick(): void {
    const stage = stages[this.state.stageLevel]
    const income = Math.max(1, Math.floor((this.state.members * 0.08 + this.state.teamLevel * 5) * stage.income * (1 + this.state.legacyLevel * 0.15)))
    this.state.offerings += income
    this.updateAllUI()
  }

  private growthTick(): void {
    const gain = 1 + this.state.outreachLevel * 2 + Math.floor(this.state.influence * 0.4)
    this.state.members += gain
    this.state.influence = Math.max(1, this.state.influence + 0.01)
    this.showToast(`Community growth +${gain} members`)
  }

  private expandChurch(): void {
    const next = stages[this.state.stageLevel + 1]
    if (!next) {
      this.showToast('Your ministry already stands complete')
      return
    }
    if (this.state.offerings < next.cost) {
      this.showToast(`Needs ${formatNumber(next.cost - this.state.offerings)} more KSh`)
      return
    }
    this.state.offerings -= next.cost
    this.state.stageLevel++
    this.state.members += Math.floor(next.capacity * 0.25)
    this.state.influence += 0.35
    if (this.stageImage) this.stageImage.setTexture(next.asset)
    this.showToast(`${next.name} opened!`)
    this.updateAllUI()
    saveState(this.state)
  }

  private applyOfflineProgress(): void {
    const elapsed = Math.min(8 * 60 * 60, Math.max(0, Math.floor((Date.now() - (this.state.lastSeen || Date.now())) / 1000)))
    if (elapsed < 60) return
    const stage = stages[this.state.stageLevel]
    const perSecond = Math.max(1, Math.floor((this.state.members * 0.08 + this.state.teamLevel * 5) * stage.income * (1 + this.state.legacyLevel * 0.15)))
    const gained = Math.floor(perSecond * elapsed * 0.35)
    if (gained > 0) {
      this.state.offerings += gained
      this.time.delayedCall(500, () => this.showToast(`Welcome back • +${formatNumber(gained)} KSh offline`))
    }
  }

  private updateAllUI(): void {
    this.worshipTeam?.setVisible(this.state.teamLevel > 0)
    this.statTexts.offerings?.setText(formatNumber(this.state.offerings))
    this.statTexts.members?.setText(formatNumber(this.state.members))
    this.statTexts.influence?.setText(this.state.influence.toFixed(1))
    this.statTexts.collectAmount?.setText(`+${formatNumber((14 + this.state.sermonLevel * 8) * (1 + this.state.faith * 0.04) * (1 + this.state.legacyLevel * 0.12))} KSh`)

    const stage = stages[this.state.stageLevel]
    this.statTexts.stageName?.setText(stage.name.toUpperCase())
    this.statTexts.stageSubtitle?.setText(stage.subtitle)

    this.upgradeCards.forEach((card) => {
      const type = card.getData('type')
      if (type === 'upgrade') {
        const key = card.getData('key') as string
        const costText = card.getData('costText') as Phaser.GameObjects.Text
        costText.setText(`${formatNumber(this.getUpgradeCost(key))} KSh`)
      }
      if (type === 'expand') {
        const next = stages[this.state.stageLevel + 1]
        const valueText = card.getData('valueText') as Phaser.GameObjects.Text
        valueText.setText(next ? `${formatNumber(next.cost)} KSh` : 'COMPLETE')
      }
    })
  }

  private createFloat(text: string, x: number, y: number, color: string): void {
    const floating = this.add.text(x, y, text, { fontFamily: 'Arial, sans-serif', fontSize: '22px', color, fontStyle: 'bold' }).setOrigin(0.5)
    floating.setStroke('#09111f', 5)
    this.tweens.add({ targets: floating, y: y - 90, alpha: 0, duration: 1200, ease: 'Sine.Out', onComplete: () => floating.destroy() })
  }

  private showToast(message: string): void {
    if (this.toastText) this.toastText.destroy()
    this.toastText = this.add.text(640, 620, message, {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#f7f1df', backgroundColor: '#13243a', padding: { x: 18, y: 10 }
    }).setOrigin(0.5)
    this.toastText.setDepth(100)
    this.time.delayedCall(2200, () => this.toastText?.destroy())
  }
}

export class MissionsScene extends Phaser.Scene {
  constructor() {
    super('MissionsScene')
  }

  create(): void {
    this.drawShell('Missions', 'DAILY MINISTRY GOALS')
    const state = loadState()
    const missions = [
      { id: 'offerings', title: 'Offerings Steward', detail: 'Reach 2,500 total offerings', target: 2500, current: state.offerings, reward: 350 },
      { id: 'members', title: 'Welcome the City', detail: 'Grow to 250 members', target: 250, current: state.members, reward: 600 },
      { id: 'influence', title: 'Build Influence', detail: 'Reach influence 3.0', target: 3, current: state.influence, reward: 900 }
    ]

    let y = 210
    missions.forEach((mission) => {
      const complete = mission.current >= mission.target
      const claimed = state.missionsClaimed.includes(mission.id)
      const card = this.add.container(640, y)
      const bg = this.add.rectangle(0, 0, 820, 118, claimed ? 0x12281f : 0x14263a).setStrokeStyle(1, complete ? 0x70b79e : 0x294157)
      const title = this.add.text(-370, -28, mission.title, { fontFamily: 'Georgia, serif', fontSize: '22px', color: '#f7f1df', fontStyle: 'bold' })
      const detail = this.add.text(-370, 8, mission.detail, { fontFamily: 'Arial, sans-serif', fontSize: '14px', color: '#91a4ba' })
      const progress = this.add.rectangle(-370, 38, 520, 8, 0x09111f).setOrigin(0, 0.5)
      const ratio = Math.min(1, mission.current / mission.target)
      this.add.rectangle(-370, 38, 520 * ratio, 8, complete ? 0x70b79e : 0xd4ad54).setOrigin(0, 0.5)
      const action = this.add.text(335, 0, claimed ? 'CLAIMED' : complete ? `CLAIM ${mission.reward}` : `${formatNumber(mission.current)} / ${formatNumber(mission.target)}`, {
        fontFamily: 'Arial, sans-serif', fontSize: '12px', color: claimed ? '#70b79e' : '#172033', backgroundColor: claimed ? undefined : complete ? '#d4ad54' : '#1d3550', padding: { x: 13, y: 10 }
      }).setOrigin(0.5).setInteractive({ useHandCursor: complete && !claimed })
      action.on('pointerdown', () => {
        if (!complete || claimed) return
        state.offerings += mission.reward
        state.missionsClaimed.push(mission.id)
        saveState(state)
        this.scene.restart()
      })
      card.add([bg, title, detail, progress, action])
      y += 138
    })
  }

  private drawShell(title: string, eyebrow: string): void {
    this.add.rectangle(640, 360, 1280, 720, 0x09111f)
    this.add.text(80, 56, eyebrow, { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#d4ad54', letterSpacing: 2 })
    this.add.text(80, 78, title, { fontFamily: 'Georgia, serif', fontSize: '46px', color: '#f7f1df', fontStyle: 'bold' })
    const back = this.add.text(1200, 82, 'BACK', { fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#aab8c6', backgroundColor: '#13243a', padding: { x: 14, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    back.on('pointerdown', () => this.scene.start('GameScene'))
  }
}

export class LegacyScene extends Phaser.Scene {
  constructor() {
    super('LegacyScene')
  }

  create(): void {
    this.add.rectangle(640, 360, 1280, 720, 0x09111f)
    this.add.text(80, 56, 'LONG-TERM IMPACT', { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#d4ad54', letterSpacing: 2 })
    this.add.text(80, 78, 'Legacy', { fontFamily: 'Georgia, serif', fontSize: '46px', color: '#f7f1df', fontStyle: 'bold' })
    const back = this.add.text(1200, 82, 'BACK', { fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#aab8c6', backgroundColor: '#13243a', padding: { x: 14, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true })
    back.on('pointerdown', () => this.scene.start('GameScene'))

    const state = loadState()
    const stage = stages[state.stageLevel]
    const cards = [
      ['WORSHIP COMMUNITY', `${formatNumber(state.members)} MEMBERS`, 'Lives connected through weekly gatherings'],
      ['MINISTRY INFLUENCE', `${state.influence.toFixed(1)} POINTS`, 'Your service reputation across the city'],
      ['BUILDING JOURNEY', stage.name, 'Current foundation for your ministry']
    ]

    cards.forEach((card, index) => {
      const x = 220 + index * 420
      this.add.rectangle(x, 380, 380, 360, 0x14263a).setStrokeStyle(1, 0x294157)
      this.add.rectangle(x, 225, 56, 56, 0x213a50).setStrokeStyle(1, 0x3b5b73)
      this.add.text(x, 225, ['◇', '✦', '⌂'][index], { fontFamily: 'Arial, sans-serif', fontSize: '24px', color: '#d4ad54' }).setOrigin(0.5)
      this.add.text(x, 310, card[0], { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#8194a8', letterSpacing: 2 }).setOrigin(0.5)
      this.add.text(x, 365, card[1], { fontFamily: 'Georgia, serif', fontSize: '25px', color: '#f7f1df', fontStyle: 'bold' }).setOrigin(0.5)
      this.add.text(x, 425, card[2], { fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#91a4ba', align: 'center', wordWrap: { width: 300 } }).setOrigin(0.5)
    })
  }
}
