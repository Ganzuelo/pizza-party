import { world, W } from './context.js'
import {
  enterSly,
  slyBeat,
  slyStep,
  slyTip,
  drawSlyBg,
  drawSlyBehind,
  drawSlyOver,
  drawSlyHud,
  slyScreen,
} from './sly.js'
import {
  enterBill,
  billBeat,
  billStep,
  billTip,
  drawBillBg,
  drawBillBehind,
  drawBillOver,
  drawBillHud,
  billScreen,
} from './bill.js'

const isSly = () => world.boss?.id === 'sly'
function enterSuite(battle) {
  enterBill(battle)
}
function enterBoss(id, battle) {
  if (id === 'sly') enterSly(battle)
  else enterBill(battle)
}
function bossBeat(delay) {
  if (isSly()) slyBeat(delay)
  else billBeat(delay)
}
function bossStep(dt) {
  if (isSly()) slyStep(dt, () => enterBill(false))
  else billStep(dt)
}
function bossTip() {
  return isSly() ? slyTip() : billTip()
}
function drawBossBg() {
  if (isSly()) drawSlyBg()
  else drawBillBg()
}
function drawBoss() {
  if (isSly()) drawSlyBehind()
  else drawBillBehind()
}
function drawBossOver() {
  if (isSly()) drawSlyOver()
  else drawBillOver()
}
function drawBossHud() {
  if (isSly()) drawSlyHud()
  else drawBillHud()
}
function bossBounds() {
  return [68, W - 68]
}
function bossScreen() {
  return isSly() ? slyScreen() : billScreen()
}

export {
  bossBeat,
  bossStep,
  drawBossHud,
  bossTip,
  drawBossBg,
  drawBoss,
  drawBossOver,
  bossBounds,
  bossScreen,
  enterBoss,
  enterSuite,
}
