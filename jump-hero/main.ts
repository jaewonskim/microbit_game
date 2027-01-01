// 점프 히어로 (Jump Hero) - micro:bit V2 레트로 아케이드용
// 조작: 좌/우 방향키(이동), A 버튼 또는 위 방향키(점프, 2단 점프 가능)
// 480px 넓이(화면 3장 분량) 횡스크롤 스테이지!

const SCREEN_W = 160
const SCREEN_H = 120
const WORLD_W = 480
const GROUND_Y = 104
const GRAVITY = 340
const JUMP_SPEED = -155
const STOMP_BOUNCE = -125
const MAX_ENEMIES = 5
const MAX_FLYERS = 3
const FLYERS_PER_BOSS = 1

namespace SpriteKind {
    export const Flyer = SpriteKind.create()
    export const Boss = SpriteKind.create()
    export const BossShot = SpriteKind.create()
    export const Deco = SpriteKind.create()
    export const ItemHeart = SpriteKind.create()
    export const ItemStar = SpriteKind.create()
    export const ItemMushroom = SpriteKind.create()
}

// 공중 벽돌 플랫폼 목록 (x1, x2, y) - 480px 월드 전체에 배치
const platX1 = [12, 102, 56, 176, 248, 326, 396]
const platX2 = [58, 148, 104, 230, 304, 376, 452]
const platY = [76, 76, 48, 72, 50, 76, 54]
const PLAT_H = 8

// 고정 하늘 배경 (구름 포함, 카메라는 월드에 맞춰 스크롤)
function drawCloud(imgRef: Image, cx: number, cy: number) {
    imgRef.fillRect(cx, cy + 3, 22, 6, 1)
    imgRef.fillRect(cx + 4, cy, 14, 5, 1)
    imgRef.fillRect(cx + 2, cy + 7, 18, 2, 9)
}

const skyBg = image.create(SCREEN_W, SCREEN_H)
skyBg.fill(9) // 밝은 하늘색
drawCloud(skyBg, 14, 16)
drawCloud(skyBg, 118, 12)
drawCloud(skyBg, 68, 26)
scene.setBackgroundImage(skyBg)

// 바닥 잔디·흙 타일 스트립 (160x16, 3장 이어 붙여 480px 구성)
const groundStrip = image.create(160, 16)
groundStrip.fillRect(0, 0, 160, 4, 7) // 밝은 잔디
groundStrip.fillRect(0, 3, 160, 2, 6) // 짙은 잔디 그림자
groundStrip.fillRect(0, 5, 160, 11, 14) // 흙
for (let gx = 4; gx < 160; gx += 12) {
    groundStrip.fillRect(gx, 8, 5, 3, 4)
    groundStrip.fillRect(gx + 6, 12, 4, 2, 4)
}
for (let tx = 0; tx < WORLD_W; tx += 160) {
    const g = sprites.create(groundStrip, SpriteKind.Deco)
    g.setPosition(tx + 80, GROUND_Y + 8)
    g.z = -10
}

// 벽돌 플랫폼 스프라이트 생성
function createBrickSprite(x1: number, x2: number, y: number) {
    const w = x2 - x1
    const brickImg = image.create(w, PLAT_H)
    brickImg.fillRect(0, 0, w, PLAT_H, 4)
    brickImg.drawRect(0, 0, w, PLAT_H, 14)
    brickImg.fillRect(1, 1, w - 2, 1, 5)
    for (let bx = 8; bx < w - 2; bx += 8) {
        brickImg.drawLine(bx, 1, bx, PLAT_H - 2, 14)
    }
    brickImg.drawLine(1, 4, w - 2, 4, 14)
    const p = sprites.create(brickImg, SpriteKind.Deco)
    p.setPosition(x1 + w / 2, y + PLAT_H / 2)
    p.z = -8
}

for (let i = 0; i < platX1.length; i++) {
    createBrickSprite(platX1[i], platX2[i], platY[i])
}

// 배경 장식 (덤불/언덕) - 스크롤 체감 강화
const bushImg = img`
    . . . . 7 7 7 7 . . . . . .
    . . 7 7 7 7 7 7 7 7 . . . .
    . 7 7 6 7 7 7 7 6 7 7 7 . .
    7 7 7 7 7 6 7 7 7 7 7 7 7 .
    6 7 6 7 7 7 7 6 7 7 6 7 6 .
    6 6 6 6 6 6 6 6 6 6 6 6 6 .
`
const bushPositions = [30, 155, 225, 315, 425]
for (let i = 0; i < bushPositions.length; i++) {
    const bush = sprites.create(bushImg, SpriteKind.Deco)
    bush.setPosition(bushPositions[i], GROUND_Y - 3)
    bush.z = -9
}

// 캐릭터 스프라이트 (오른쪽 / 왼쪽)
const heroRight = img`
    . . . . 2 2 2 2 2 . . . . .
    . . . 2 2 2 2 2 2 2 2 . . .
    . . . e e e d d f d . . . .
    . . e d e d d d f d d . . .
    . . e d e e d d d f d . . .
    . . e e d d d d f f . . . .
    . . . . d d d d d d . . . .
    . . . 2 2 8 2 2 8 2 . . . .
    . . 2 2 2 8 2 2 8 2 2 . . .
    . . d d 2 8 8 8 8 2 d . . .
    . . d d 8 5 8 8 5 8 d . . .
    . . . . 8 8 8 8 8 8 . . . .
    . . . . 8 8 . . 8 8 . . . .
    . . . e e e . . e e e . . .
`
const heroLeft = heroRight.clone()
heroLeft.flipX()

// 몬스터 1: 버섯형 (갈색)
const goombaImg = img`
    . . . . e e e e e e . . . .
    . . . e e e e e e e e . . .
    . . e e 4 e e e e 4 e e . .
    . e e e e e e e e e e e e .
    . e e f f e e e e f f e e .
    e e e f 1 e e e e 1 f e e e
    e e e e e e e e e e e e e e
    . . . d d d d d d d d . . .
    . . . d d d d d d d d . . .
    . . . f f f . . f f f . . .
    . . f f f f . . f f f f . .
`

// 몬스터 2: 슬라임형 (보라/파랑, 빠른 몬스터)
const slimeImg = img`
    . . . . . a a a a . . . . .
    . . . a a a a a a a a . . .
    . . a a a a a a a a a a . .
    . a a a a a a a a a a a a .
    . a a f 1 a a a a f 1 a a .
    a a a f f a a a a f f a a a
    a a a a a a a a a a a a a a
    a a c a a c c c c a a c a a
    . a a a a a a a a a a a a .
`

// 몬스터 3: 날아다니는 박쥐/날개 몬스터
const flyerImg = img`
    . . . . . . . . . . . . . .
    . 2 . . . . . . . . . . 2 .
    2 4 2 . . . 2 2 . . . 2 4 2
    2 5 4 2 . 2 2 2 2 . 2 4 5 2
    . 2 5 4 2 2 f 1 2 2 4 5 2 .
    . . 2 2 2 2 2 2 2 2 2 2 . .
    . . . . . 2 f f 2 . . . . .
    . . . . . . 2 2 . . . . . .
`

// 보스 스프라이트 (왕관 쓴 대왕 몬스터)
const bossImg = img`
    . . . . . 5 . 5 . 5 . . . . . .
    . . . . . 5 5 5 5 5 . . . . . .
    . . . . 2 2 2 2 2 2 2 . . . . .
    . . . 2 2 4 4 4 4 4 2 2 . . . .
    . . 2 2 2 2 2 2 2 2 2 2 2 . . .
    . . 2 2 f 5 2 2 2 f 5 2 2 . . .
    . . 2 2 f f 2 2 2 f f 2 2 . . .
    . 2 2 2 2 2 f f f 2 2 2 2 2 . .
    . 2 2 1 2 1 2 1 2 1 2 1 2 2 . .
    2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 .
    2 2 c c c 4 4 4 4 4 c c c 2 2 .
    . 2 c c 4 4 5 5 5 4 4 c c 2 . .
    . . c c 4 4 4 4 4 4 4 c c . . .
    . . c c c 4 4 4 4 4 c c c . . .
    . . . f f f . . . f f f . . . .
    . . f f f f . . . f f f f . . .
`

// 슈퍼 보스 스프라이트 (거대한 검은 마리오)
const superBossImg = img`
    . . . . . f f f f f f f . . . . . .
    . . . . f f f 2 2 2 f f f . . . . .
    . . . f f f f 2 5 2 f f f f f . . .
    . . . f f f f f f f f f f f f f . .
    . . . c c c c d d d c d . . . . . .
    . . c c d c d d d 2 d d d . . . . .
    . . c c d c c d d d 2 d d . . . . .
    . . c c c d d d d f f f . . . . . .
    . . . . d d d f f f f d . . . . . .
    . . . . f f f c f f c f f . . . . .
    . . . f f f f c f f c f f f . . . .
    . . f f f f f c c c c f f f f . . .
    . . d d f f c 5 c c 5 c f f d . . .
    . . d d d c c c c c c c d d d . . .
    . . . . c c c c c c c c c c . . . .
    . . . . c c c c . . c c c c . . . .
    . . . f f f f . . . . f f f f . . .
    . . f f f f f . . . . f f f f f . .
`

// 보스 화염구 스프라이트
const fireballImg = img`
    . . 2 2 . .
    . 2 4 5 2 .
    2 4 5 1 4 2
    2 4 5 1 4 2
    . 2 4 5 2 .
    . . 2 2 . .
`

// 슈퍼 보스 똥 발사체 스프라이트 (일반 / 큰 똥)
const poopImg = img`
    . . . e . . .
    . . . e e . .
    . . e 4 e . .
    . e e e e e .
    . e f 1 f e .
    e e e e e e e
    . e 4 e 4 e .
`

const bigPoopImg = img`
    . . . . . . e e . . . . . . .
    . . . . . . e 4 e . . . . . .
    . . . . . e e 4 e e . . . . .
    . . . . e e e e e e . . . . .
    . . . e e 4 e e e 4 e . . . .
    . . e e e e e e e e e e . . .
    . . e e f f e e f f e e . . .
    . e e e f 1 e e f 1 e e e . .
    . e e e e e e e e e e e e . .
    e e e 4 e e f f e e 4 e e e .
    e e e e e e e e e e e e e e .
    . e e 4 e e e e e e 4 e e . .
    . . e e e 4 4 4 4 e e e . . .
`

// 아이템 스프라이트: 하트(+1 생명), 무적 별, 슈퍼 버섯(점프/속도 UP)
const heartImg = img`
    . 2 2 . . 2 2 .
    2 3 2 2 2 2 2 2
    2 3 2 2 2 2 2 2
    2 2 2 2 2 2 2 2
    . 2 2 2 2 2 2 .
    . . 2 2 2 2 . .
    . . . 2 2 . . .
`

const starItemImg = img`
    . . . 5 . . .
    . . . 5 . . .
    . . 5 4 5 . .
    5 5 4 1 4 5 5
    . 5 4 5 4 5 .
    . . 5 4 5 . .
    . 5 4 . 4 5 .
`

const mushroomImg = img`
    . . 2 2 2 2 . .
    . 2 1 2 2 1 2 .
    2 1 1 2 2 1 1 2
    2 2 2 2 2 2 2 2
    . . 1 d d 1 . .
    . . 1 f d 1 . .
    . . 1 1 1 1 . .
`

// 코인 스프라이트
const coinImg = img`
    . . 5 5 5 5 . .
    . 5 4 5 5 1 5 .
    5 4 5 4 4 5 1 5
    5 4 5 4 5 5 1 5
    5 4 5 4 5 5 1 5
    5 4 5 4 4 5 1 5
    . 5 4 5 5 4 5 .
    . . 5 5 5 5 . .
`

// 플레이어 생성 (월드 중앙 근처가 아닌 왼쪽 시작 구역에서 출발)
const player = sprites.create(heroRight, SpriteKind.Player)
player.setPosition(80, GROUND_Y - 8)
player.ay = GRAVITY
controller.moveSprite(player, 92, 0)

let facingRight = true
let onGround = false
let jumpsLeft = 2
let combo = 0
let invulnUntil = 0
let starUntil = 0
let superUntil = 0
let superActive = false

// 보스 상태 변수
let activeBoss: Sprite = null
let bossHp = 0
let bossCount = 0
let isSuperBoss = false
let flyersDefeated = 0
let bossInvulnUntil = 0
let bossNextAction = 0

info.setScore(0)
info.setLife(6)

// 시작 타이틀
game.splash("JUMP HERO!", "A/UP: JUMP")
music.powerUp.play()

// 점프 함수 (2단 점프 지원, 슈퍼 버섯 먹으면 더 높게 점프)
function doJump() {
    if (onGround || jumpsLeft > 0) {
        player.vy = game.runtime() < superUntil ? -185 : JUMP_SPEED
        if (onGround) {
            onGround = false
            jumpsLeft = 1
        } else {
            jumpsLeft = jumpsLeft - 1
            player.startEffect(effects.trail, 150)
        }
        music.jumpUp.play()
    }
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    doJump()
})

controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    doJump()
})

// 플랫폼 착지 판정 (한 방향: 위에서만 착지)
function checkPlatformFor(sprite: Sprite, prevBottom: number, x1: number, x2: number, y: number): boolean {
    if (sprite.vy >= 0 && sprite.right > x1 + 2 && sprite.left < x2 - 2) {
        if (prevBottom <= y + 6 && sprite.bottom >= y) {
            sprite.bottom = y
            sprite.vy = 0
            return true
        }
    }
    return false
}

// 플레이어·카메라·몬스터·보스 업데이트
let lastBottom = player.bottom
game.onUpdate(function () {
    // 플레이어 월드 좌/우 경계 제한
    if (player.left < 2) {
        player.left = 2
    } else if (player.right > WORLD_W - 2) {
        player.right = WORLD_W - 2
    }

    // 횡스크롤 카메라 (월드 범위 안으로 부드럽게 고정)
    const camX = Math.max(SCREEN_W / 2, Math.min(WORLD_W - SCREEN_W / 2, player.x))
    scene.centerCameraAt(camX, SCREEN_H / 2)

    // 이동 방향에 따라 스프라이트 반전
    if (player.vx > 0 && !facingRight) {
        facingRight = true
        player.setImage(heroRight)
    } else if (player.vx < 0 && facingRight) {
        facingRight = false
        player.setImage(heroLeft)
    }

    // 플레이어 착지 체크
    let landed = false
    if (player.bottom >= GROUND_Y) {
        player.bottom = GROUND_Y
        if (player.vy > 0) {
            player.vy = 0
        }
        landed = true
    } else {
        for (let i = 0; i < platX1.length; i++) {
            if (checkPlatformFor(player, lastBottom, platX1[i], platX2[i], platY[i])) {
                landed = true
                break
            }
        }
    }

    if (landed) {
        onGround = true
        jumpsLeft = 2
        combo = 0
    } else {
        onGround = false
    }

    lastBottom = player.bottom

    // 무적 별 효과 및 슈퍼 버섯 속도 관리
    const now = game.runtime()
    if (now < superUntil && !superActive) {
        superActive = true
        controller.moveSprite(player, 125, 0)
    } else if (now >= superUntil && superActive) {
        superActive = false
        controller.moveSprite(player, 92, 0)
    }

    // 무적 깜빡임 효과 (무적 별 사용 중엔 깜빡이지 않고 반짝임)
    if (now < starUntil) {
        player.setFlag(SpriteFlag.Invisible, false)
        if (Math.idiv(now, 100) % 2 == 0) {
            player.startEffect(effects.starField, 60)
        }
    } else if (now < invulnUntil) {
        const blink = Math.idiv(now, 90) % 2 == 0
        player.setFlag(SpriteFlag.Invisible, blink)
    } else {
        player.setFlag(SpriteFlag.Invisible, false)
    }

    // 지상 몬스터 중력 착지 및 월드 끝 반전
    const enemies = sprites.allOfKind(SpriteKind.Enemy)
    for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i]
        if (e.bottom >= GROUND_Y) {
            e.bottom = GROUND_Y
            if (e.vy > 0) {
                e.vy = 0
            }
        } else {
            const ePrev = e.bottom - 2
            for (let j = 0; j < platX1.length; j++) {
                if (checkPlatformFor(e, ePrev, platX1[j], platX2[j], platY[j])) {
                    break
                }
            }
        }
        if (e.left <= 2 && e.vx < 0) {
            e.vx = Math.abs(e.vx)
        } else if (e.right >= WORLD_W - 2 && e.vx > 0) {
            e.vx = -Math.abs(e.vx)
        }
    }

    // 날아다니는 몬스터 (파도 모양 비행 + 월드 끝 반전)
    const flyers = sprites.allOfKind(SpriteKind.Flyer)
    for (let i = 0; i < flyers.length; i++) {
        const f = flyers[i]
        f.vy = Math.sin(game.runtime() * 0.006 + i * 2) * 32
        if (f.top < 20 && f.vy < 0) {
            f.top = 20
            f.vy = 20
        } else if (f.bottom > GROUND_Y - 10 && f.vy > 0) {
            f.bottom = GROUND_Y - 10
            f.vy = -20
        }
        if (f.left <= 2 && f.vx < 0) {
            f.vx = Math.abs(f.vx)
        } else if (f.right >= WORLD_W - 2 && f.vx > 0) {
            f.vx = -Math.abs(f.vx)
        }
    }

    // 보스 화염구가 월드 밖으로 나가면 제거
    const shots = sprites.allOfKind(SpriteKind.BossShot)
    for (let i = 0; i < shots.length; i++) {
        const s = shots[i]
        if (s.right < 0 || s.left > WORLD_W) {
            s.destroy()
        }
    }

    // 보스 AI (바닥 이동, 주기적 점프 & 화염구 발사)
    if (activeBoss) {
        if (activeBoss.bottom >= GROUND_Y) {
            activeBoss.bottom = GROUND_Y
            if (activeBoss.vy > 0) {
                activeBoss.vy = 0
            }
        }
        if (activeBoss.left <= 2 && activeBoss.vx < 0) {
            activeBoss.vx = Math.abs(activeBoss.vx)
        } else if (activeBoss.right >= WORLD_W - 2 && activeBoss.vx > 0) {
            activeBoss.vx = -Math.abs(activeBoss.vx)
        }

        // 피격 깜빡임
        if (game.runtime() < bossInvulnUntil) {
            const bBlink = Math.idiv(game.runtime(), 70) % 2 == 0
            activeBoss.setFlag(SpriteFlag.Invisible, bBlink)
        } else {
            activeBoss.setFlag(SpriteFlag.Invisible, false)
        }

        // 주기적 점프 또는 화염구 공격 (슈퍼 보스는 더 빠르고 강력!)
        if (game.runtime() >= bossNextAction) {
            bossNextAction = game.runtime() + (isSuperBoss ? 1250 : 1800)
            if (randint(0, 1) == 0 && activeBoss.bottom >= GROUND_Y - 1) {
                activeBoss.vy = isSuperBoss ? -148 : -125
                music.jumpUp.play()
            } else {
                const dir = player.x < activeBoss.x ? -1 : 1
                const useBigPoop = isSuperBoss && randint(0, 1) == 0
                const projImg = useBigPoop ? bigPoopImg : poopImg
                const shot = sprites.create(projImg, SpriteKind.BossShot)
                shot.setPosition(activeBoss.x + dir * 10, activeBoss.y + (useBigPoop ? 0 : 2))
                shot.vx = dir * (isSuperBoss ? (useBigPoop ? 54 : 70) : 56)
                if (isSuperBoss && !useBigPoop) {
                    const shot2 = sprites.create(poopImg, SpriteKind.BossShot)
                    shot2.setPosition(activeBoss.x - dir * 9, activeBoss.y + 2)
                    shot2.vx = -dir * 70
                }
                music.pewPew.play()
            }
        }
    }
})

// 몬스터 충돌 공통 처리: 위에서 밟거나 무적 별 상태면 처치, 아니면 피해
function handleMonsterOverlap(monster: Sprite, basePoints: number, isFlyer: boolean) {
    const isStar = game.runtime() < starUntil
    const isStomp = player.vy > 0 && player.bottom < monster.y + 5
    if (isStomp || isStar) {
        monster.destroy(effects.spray, 180)
        if (!isStar) {
            player.vy = STOMP_BOUNCE
            onGround = false
            jumpsLeft = 1
        }
        combo = combo + 1
        const bonus = combo >= 2 ? basePoints * combo : basePoints
        info.changeScoreBy(bonus)
        if (isFlyer && !activeBoss) {
            flyersDefeated = flyersDefeated + 1
            if (flyersDefeated >= FLYERS_PER_BOSS) {
                flyersDefeated = 0
                spawnBoss()
            } else if (combo >= 2) {
                player.sayText("x" + combo + "! " + flyersDefeated + "/" + FLYERS_PER_BOSS, 500)
            } else {
                player.sayText(flyersDefeated + "/" + FLYERS_PER_BOSS, 450)
            }
        } else if (combo >= 2) {
            player.sayText("x" + combo + "!", 400)
        }
        music.baDing.play()
    } else if (game.runtime() >= invulnUntil) {
        invulnUntil = game.runtime() + 1200
        monster.destroy(effects.disintegrate, 200)
        scene.cameraShake(4, 250)
        info.changeLifeBy(-1)
        combo = 0
        music.wawawawaa.play()
    }
}

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (sprite, enemy) {
    handleMonsterOverlap(enemy, 2, false)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Flyer, function (sprite, flyer) {
    handleMonsterOverlap(flyer, 3, true)
})

// 보스 충돌: 위에서 밟거나 무적 별 상태면 HP 감소, 옆/아래에서 닿으면 피해
sprites.onOverlap(SpriteKind.Player, SpriteKind.Boss, function (sprite, boss) {
    const isStar = game.runtime() < starUntil
    const isStomp = player.vy > 0 && player.bottom < boss.y + 6
    if (isStomp || isStar) {
        if (!isStar) {
            player.vy = -145
            onGround = false
            jumpsLeft = 2
        }
        if (game.runtime() >= bossInvulnUntil) {
            bossInvulnUntil = game.runtime() + 500
            bossHp = bossHp - 1
            scene.cameraShake(3, 150)
            if (bossHp <= 0) {
                boss.destroy(effects.fire, 450)
                activeBoss = null
                if (isSuperBoss) {
                    info.changeScoreBy(25)
                    info.changeLifeBy(2)
                    player.sayText("SUPER CLEAR!", 1300)
                } else {
                    info.changeScoreBy(10)
                    info.changeLifeBy(1)
                    player.sayText("BOSS CLEAR!", 1200)
                }
                music.powerUp.play()
            } else {
                boss.sayText("HP:" + bossHp, 700)
                music.smallCrash.play()
            }
        }
    } else if (game.runtime() >= invulnUntil) {
        invulnUntil = game.runtime() + 1200
        scene.cameraShake(5, 300)
        info.changeLifeBy(isSuperBoss ? -2 : -1)
        combo = 0
        music.wawawawaa.play()
    }
})

// 보스 화염구 피격 (무적 별 상태면 피해 없이 파괴)
sprites.onOverlap(SpriteKind.Player, SpriteKind.BossShot, function (sprite, shot) {
    shot.destroy(effects.fire, 120)
    if (game.runtime() < starUntil) {
        info.changeScoreBy(1)
        music.baDing.play()
    } else if (game.runtime() >= invulnUntil) {
        invulnUntil = game.runtime() + 1200
        scene.cameraShake(4, 250)
        info.changeLifeBy(activeBoss && isSuperBoss ? -2 : -1)
        combo = 0
        music.wawawawaa.play()
    }
})

// 보스를 현재 화면 오른쪽 끝에서 소환 (첫 번째/홀수 번째가 검은 마리오 슈퍼 보스!)
function spawnBoss() {
    bossCount = bossCount + 1
    isSuperBoss = bossCount % 2 == 1
    bossHp = isSuperBoss ? 5 : Math.min(5, 2 + bossCount)
    activeBoss = sprites.create(isSuperBoss ? superBossImg : bossImg, SpriteKind.Boss)
    const camLeft = Math.max(0, Math.min(WORLD_W - SCREEN_W, player.x - SCREEN_W / 2))
    const bx = Math.min(WORLD_W - 12, camLeft + SCREEN_W - 10)
    activeBoss.setPosition(bx, GROUND_Y - 10)
    const bSpeed = isSuperBoss ? 44 : 32
    activeBoss.vx = -bSpeed
    activeBoss.ay = GRAVITY
    bossInvulnUntil = game.runtime() + 600
    bossNextAction = game.runtime() + (isSuperBoss ? 1100 : 1400)
    activeBoss.sayText((isSuperBoss ? "SUPER BOSS! " : "BOSS! ") + "HP:" + bossHp, 1300)
    scene.cameraShake(isSuperBoss ? 5 : 3, 300)
    music.powerDown.play()

    // 슈퍼 보스 등장 시 걸어다니는 몬스터 5마리 동시 배치
    if (isSuperBoss) {
        const existing = sprites.allOfKind(SpriteKind.Enemy)
        for (let i = 0; i < existing.length; i++) {
            existing[i].destroy()
        }
        for (let i = 0; i < 5; i++) {
            spawnEnemy()
        }
    }
}

// 코인 획득
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (sprite, coin) {
    coin.destroy(effects.hearts, 120)
    info.changeScoreBy(1)
    music.baDing.play()
})

// 아이템 획득: 하트(+1 생명)
sprites.onOverlap(SpriteKind.Player, SpriteKind.ItemHeart, function (sprite, item) {
    item.destroy(effects.hearts, 200)
    info.changeLifeBy(1)
    player.sayText("LIFE +1!", 700)
    music.powerUp.play()
})

// 아이템 획득: 무적 별 (5초 무적)
sprites.onOverlap(SpriteKind.Player, SpriteKind.ItemStar, function (sprite, item) {
    item.destroy(effects.smiles, 200)
    starUntil = game.runtime() + 5000
    player.sayText("STAR!", 700)
    music.powerUp.play()
})

// 아이템 획득: 슈퍼 버섯 (7초 점프/속도 UP)
sprites.onOverlap(SpriteKind.Player, SpriteKind.ItemMushroom, function (sprite, item) {
    item.destroy(effects.spray, 200)
    superUntil = game.runtime() + 7000
    player.sayText("POWER UP!", 700)
    music.powerUp.play()
})

// 몬스터 스폰 (플레이어 주변 범위 중심으로 등장)
function spawnEnemy() {
    if (sprites.allOfKind(SpriteKind.Enemy).length >= MAX_ENEMIES) {
        return
    }
    const isSlime = randint(0, 100) < Math.min(45, 15 + info.score())
    const eImg = isSlime ? slimeImg : goombaImg
    const enemy = sprites.create(eImg, SpriteKind.Enemy)

    const baseSpeed = isSlime ? 42 : 28
    const speed = Math.min(72, baseSpeed + Math.idiv(info.score(), 5) * 3)
    const fromLeft = randint(0, 1) == 0

    const offset = fromLeft ? -randint(55, 95) : randint(55, 95)
    const sx = Math.max(12, Math.min(WORLD_W - 12, player.x + offset))
    enemy.setPosition(sx, GROUND_Y - 6)
    enemy.vx = fromLeft ? speed : -speed
    enemy.ay = GRAVITY
}

// 비행 몬스터 스폰
function spawnFlyer() {
    if (sprites.allOfKind(SpriteKind.Flyer).length >= MAX_FLYERS) {
        return
    }
    const flyer = sprites.create(flyerImg, SpriteKind.Flyer)
    const fromLeft = randint(0, 1) == 0
    const speed = Math.min(64, 34 + Math.idiv(info.score(), 6) * 3)
    const offset = fromLeft ? -randint(55, 95) : randint(55, 95)
    const sx = Math.max(12, Math.min(WORLD_W - 12, player.x + offset))
    flyer.setPosition(sx, randint(30, 74))
    flyer.vx = fromLeft ? speed : -speed
}

// 코인 스폰 (월드 전체 플랫폼 & 바닥)
function spawnCoin() {
    if (sprites.allOfKind(SpriteKind.Food).length >= 6) {
        return
    }
    const coin = sprites.create(coinImg, SpriteKind.Food)
    if (randint(0, 3) == 0) {
        coin.setPosition(randint(20, WORLD_W - 20), GROUND_Y - 18)
    } else {
        const idx = randint(0, platX1.length - 1)
        coin.setPosition(randint(platX1[idx] + 6, platX2[idx] - 6), platY[idx] - 12)
    }
}

// 아이템 스폰 (월드 전체 플랫폼 & 바닥, 최대 2개)
function spawnItem() {
    const total = sprites.allOfKind(SpriteKind.ItemHeart).length
        + sprites.allOfKind(SpriteKind.ItemStar).length
        + sprites.allOfKind(SpriteKind.ItemMushroom).length
    if (total >= 2) {
        return
    }
    const roll = randint(0, 2)
    let item: Sprite = null
    if (roll == 0) {
        item = sprites.create(heartImg, SpriteKind.ItemHeart)
    } else if (roll == 1) {
        item = sprites.create(starItemImg, SpriteKind.ItemStar)
    } else {
        item = sprites.create(mushroomImg, SpriteKind.ItemMushroom)
    }
    const idx = randint(0, platX1.length - 1)
    item.setPosition(randint(platX1[idx] + 8, platX2[idx] - 8), platY[idx] - 10)
}

// 초기 배치
spawnEnemy()
spawnFlyer()
spawnCoin()
spawnCoin()
spawnCoin()
spawnItem()

// 주기적 몬스터·코인·아이템 생성 (보스전 중에는 일반 몬스터 스폰 제한)
game.onUpdateInterval(2000, function () {
    if (!activeBoss) {
        spawnEnemy()
    }
})

game.onUpdateInterval(2800, function () {
    if (!activeBoss) {
        spawnFlyer()
    }
})

game.onUpdateInterval(2200, function () {
    spawnCoin()
})

// 일반 몬스터·비행 몬스터도 주기적으로 똥 발사!
game.onUpdateInterval(2800, function () {
    if (sprites.allOfKind(SpriteKind.BossShot).length >= 5) {
        return
    }
    const enemies = sprites.allOfKind(SpriteKind.Enemy)
    if (enemies.length > 0) {
        const shooter = enemies[randint(0, enemies.length - 1)]
        const dir = player.x < shooter.x ? -1 : 1
        const p = sprites.create(poopImg, SpriteKind.BossShot)
        p.setPosition(shooter.x + dir * 6, shooter.y)
        p.vx = dir * 42
    }
    const flyers = sprites.allOfKind(SpriteKind.Flyer)
    if (flyers.length > 0) {
        const fShooter = flyers[randint(0, flyers.length - 1)]
        const dir = player.x < fShooter.x ? -1 : 1
        const fp = sprites.create(poopImg, SpriteKind.BossShot)
        fp.setPosition(fShooter.x + dir * 6, fShooter.y + 2)
        fp.vx = dir * 46
    }
})

game.onUpdateInterval(6500, function () {
    spawnItem()
})
