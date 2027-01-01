// 우주 피하기 (Space Dodge) - micro:bit V2 레트로 아케이드용
// 조작: 방향키(이동), A 버튼(레이저 발사)

scene.setBackgroundColor(15)
effects.starField.startScreenEffect()

const shipImg = img`
    . . . . . . 1 1 . . . . . . . .
    . . . . . 1 9 9 1 . . . . . . .
    . . . . . 1 9 9 1 . . . . . . .
    . . . . 1 1 8 8 1 1 . . . . . .
    . . . . 1 9 8 8 9 1 . . . . . .
    . . . 1 1 9 9 9 9 1 1 . . . . .
    . . 1 2 1 1 1 1 1 1 2 1 . . . .
    . 1 2 2 1 9 9 9 9 1 2 2 1 . . .
    1 2 . . 1 1 1 1 1 1 . . 2 1 . .
    1 . . . . 2 4 4 2 . . . . 1 . .
    . . . . . 4 5 5 4 . . . . . . .
    . . . . . . 5 5 . . . . . . . .
`

const meteorImg = img`
    . . . . . c c c c . . . . . . .
    . . . c c b b c c c c . . . . .
    . . c b b c c b b b c c . . . .
    . c b c c c c c c b b c . . . .
    . c b c f f c c c c b c . . . .
    c c c c f f c b b c c c c . . .
    c b b c c c c b b c f c c . . .
    c b b c c c c c c c f c c . . .
    . c c b b c c c c c c c . . . .
    . . c c b b c c b b c . . . . .
    . . . . c c c c c c . . . . . .
`

const starImg = img`
    . . . . 5 . . . .
    . . . . 5 . . . .
    . . . 5 4 5 . . .
    5 5 5 4 5 4 5 5 5
    . 5 4 5 1 5 4 5 .
    . . 5 4 5 4 5 . .
    . 5 4 5 . 5 4 5 .
    . 5 . . . . 5 . .
`

const laserImg = img`
    . 2 .
    2 5 2
    2 5 2
    2 4 2
    . 2 .
`

let player = sprites.create(shipImg, SpriteKind.Player)
player.setPosition(80, 98)
player.setStayInScreen(true)
controller.moveSprite(player, 100, 80)

info.setScore(0)
info.setLife(3)

// 게임 시작 알림
music.powerUp.play()

// A 버튼: 레이저 발사
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    let laser = sprites.createProjectileFromSprite(laserImg, player, 0, -140)
    laser.setKind(SpriteKind.Projectile)
    music.pewPew.play()
})

// 레이저가 운석에 맞음
sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (projectile, enemy) {
    projectile.destroy()
    enemy.destroy(effects.fire, 200)
    info.changeScoreBy(2)
    music.smallCrash.play()
})

// 우주선이 별을 먹음
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite, star) {
    star.destroy(effects.hearts, 150)
    info.changeScoreBy(1)
    music.baDing.play()
})

// 우주선이 운석에 부딪힘
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, enemy) {
    enemy.destroy(effects.disintegrate, 250)
    scene.cameraShake(4, 300)
    info.changeLifeBy(-1)
    music.wawawawaa.play()
})

// 운석 생성 (점수에 따라 점점 빨라짐)
game.onUpdateInterval(800, function () {
    let speed = Math.min(110, 45 + info.score() * 2)
    let meteor = sprites.createProjectileFromSide(meteorImg, randint(-10, 10), speed)
    meteor.setPosition(randint(10, 150), 0)
    meteor.setKind(SpriteKind.Enemy)
})

// 별 생성
game.onUpdateInterval(1800, function () {
    let star = sprites.createProjectileFromSide(starImg, 0, 35)
    star.setPosition(randint(14, 146), 0)
    star.setKind(SpriteKind.Food)
})
