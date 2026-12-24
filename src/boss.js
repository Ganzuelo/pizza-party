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

import { enterRay, rayStep, rayTip, drawRayBg, drawRay, drawRayHud, rayScreen } from './ray.js'

const isRay = () => world.boss?.id === 'ray'
const isSly = () => world.boss?.id === 'sly'
function enterSuite(battle) {
  enterBill(battle)
}
function enterBoss(id, battle) {
  if (id === 'ray') return enterRay(battle)
  if (id === 'sly') enterSly(battle)
  else enterBill(battle)
}
function bossBeat(delay) {
  if (isSly()) slyBeat(delay)
  else billBeat(delay)
}
function bossStep(dt) {
  if (isRay()) return rayStep(dt)
  if (isSly()) slyStep(dt, () => enterBill(false))
  else billStep(dt)
}
function bossTip() {
  if (isRay()) return rayTip()
  return isSly() ? slyTip() : billTip()
}
function drawBossBg() {
  if (isRay()) return drawRayBg()
  if (isSly()) drawSlyBg()
  else drawBillBg()
}
function drawBoss() {
  if (isRay()) return drawRay()
  if (isSly()) drawSlyBehind()
  else drawBillBehind()
}
function drawBossOver() {
  if (isRay()) return
  if (isSly()) drawSlyOver()
  else drawBillOver()
}
function drawBossHud() {
  if (isRay()) return drawRayHud()
  if (isSly()) drawSlyHud()
  else drawBillHud()
}
function bossBounds() {
  return [68, W - 68]
}
function bossScreen() {
  if (isRay()) return rayScreen()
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
