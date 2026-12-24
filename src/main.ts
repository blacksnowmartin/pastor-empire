import './app.css'
import Phaser from 'phaser'
import {
  BootScene,
  MenuScene,
  GameScene,
  MissionsScene,
  LegacyScene
} from './game'

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  backgroundColor: '#09111f',
  render: {
    antialias: true,
    pixelArt: false
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, MenuScene, GameScene, MissionsScene, LegacyScene]
}

new Phaser.Game(config)
