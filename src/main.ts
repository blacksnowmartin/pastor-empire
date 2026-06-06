import './style.css'
import Phaser from 'phaser'
import { BootScene, MenuScene, GameScene, ShopScene, EventsScene } from './scenes'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 960,
  height: 640,
  backgroundColor: '#10131e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, MenuScene, GameScene, ShopScene, EventsScene]
}

new Phaser.Game(config)
