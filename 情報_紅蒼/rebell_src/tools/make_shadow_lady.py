# -*- coding: utf-8 -*-
"""青い月の前の少女（月詠 ルイ）を、公式の絵「青月と紅月の背中合わせ決戦.png」から、動かせる部品にする。make_title_shadow.py から使う。

  1. 輪郭（LINE）どおりに部品へ切り分ける。上に重なる部品の下は、動いてもすき間が見えないように、少し先まで色をのばす
  2. 絵にかかっている光のすじと花びらを消す（題では、光は別に描いて動かす）
  3. 部品は四角い網の目に、髪（HAIR = 毛束の中心の線）は帯にして、点ごとに「どの関節について動くか」「布としてどれだけなびくか」を書きこむ
  形の単位は、もとの絵の画素。画面での大きさと場所は js/67_title_lady.js が決める
1 点 = 整数 16 個: x, y, z, 種類 ／ u, v, 透ける度合い, 光る度合い ／ 頭・肩・ひじ・手首につく度合い ／ なびく向き x・y, なびく大きさ, 波のずれ
種類: 0 = 絵をはった部品、1 = 髪、2 = 光る所（目・胸の石・すその星座）、3 = 体をめぐる光の帯、4 = 花びら、5 = 手の前の三日月の陣
"""
import math, os
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import distance_transform_edt
import art_find

PI = math.pi
SRC = '青月と紅月の背中合わせ決戦.png'
W, H, EXT, KA, AW, AH, PAD = 1672, 941, 130, 0.70, 1024, 1024, 9      # もとの絵の大きさ、下へのばす分、はる絵の細かさ（もとの絵に対して）、はる絵の大きさ、すき間
# 部品の輪郭（もとの絵の画素）
LINE = {
    'arm': '640,363 633,364 622,366 610,370 600,374 588,375 580,372 567,373 560,374 548,374 535,373 522,370 512,366 502,363 492,364 482,363 472,364 460,367 445,370 430,372 415,373 405,374 398,373 388,371 380,369 372,366 362,362 354,358 347,352 341,345 334,336 328,325 322,314 319,311 316,314 318,326 322,338 327,348 331,357 329,358 322,353 312,346 300,338 290,329 283,321 280,322 283,329 289,338 297,346 306,353 316,359 321,361 312,362 300,362 285,363 270,363 265,366 269,370 278,373 290,372 302,373 314,375 317,377 308,380 301,386 294,395 286,402 283,406 290,409 298,406 306,398 313,391 318,388 318,396 317,405 314,412 315,418 320,418 323,412 323,403 324,395 327,389 335,391 345,394 354,397 351,402 347,410 347,420 351,426 355,422 358,414 365,408 372,403 385,402 392,403 402,401 415,401 430,404 445,407 460,410 475,413 485,414 493,413 505,413 520,414 535,413 550,413 565,415 580,416 590,420 600,420 610,421 625,424 632,427 637,437 641,447 646,455 650,458 656,455 663,448 669,438 673,425 674,412 673,398 669,385 663,374 655,367',
    'head': '680,181 668,181 655,183 645,185 635,189 622,196 612,202 605,209 597,221 590,235 583,249 576,264 571,278 567,292 568,306 573,318 577,328 573,338 565,348 556,356 552,366 562,372 580,371 600,373 613,368 622,365 634,363 640,350 646,352 655,356 664,359 672,361 682,361 690,358 698,354 712,353 726,355 735,357 745,360 755,365 757,372 752,385 752,395 758,399 766,396 771,390 777,398 784,410 788,421 796,418 804,410 807,398 807,384 804,370 799,354 796,338 794,322 791,308 786,295 780,282 773,270 767,258 761,246 755,234 749,224 742,214 734,204 724,196 714,190 704,185 692,182',
    'collar': '645,352 655,356 664,359 682,361 700,353 715,353 727,355 735,357 745,360 755,363 758,366 755,373 750,383 747,391 752,398 760,401 768,405 776,411 780,420 784,432 770,440 752,436 735,425 715,415 695,402 675,385 662,373 652,363',
    'cape': '655,366 663,373 669,384 673,398 675,412 674,426 670,439 664,449 656,456 650,459 648,466 650,474 640,480 628,484 614,490 600,497 588,504 576,512 566,519 575,517 585,513 598,514 608,519 616,528 624,538 633,547 638,550 642,546 641,536 645,530 655,523 668,521 682,522 695,526 708,532 720,538 732,544 741,549 746,533 752,515 757,498 760,480 761,466 763,455 770,480 772,500 772,518 772,536 785,535 796,535 806,539 815,546 823,554 821,542 828,543 833,534 830,524 824,509 816,493 808,480 801,470 795,456 790,443 785,430 781,418 775,408 762,402 750,398 740,392 715,385 690,378 670,370',
    'capeIn': '566,519 570,528 576,540 584,551 594,561 606,570 620,577 634,582 647,585 655,575 660,565 658,556 665,549 669,541 662,528 650,525 640,520 620,505 600,497',
    'capeIn2': '612,421 608,438 605,455 603,472 602,494 615,490 630,484 645,478 652,472 648,460 642,448 637,436 631,426 622,422',
    'capeIn3': '780,534 790,535 805,538 815,545 823,553 825,560 820,570 810,579 797,583 784,584 776,582 776,560',
    'shirt': '740,440 752,440 765,450 775,480 785,520 784,540 781,558 776,575 776,588 768,597 779,606 781,620 780,637 772,636 762,632 745,627 733,622 715,612 700,605 685,601 668,597 650,596 646,593 651,582 658,572 668,566 659,561 665,549 668,540 662,526 680,500 720,470',
    'hand2': '778,585 783,596 790,607 797,612 800,618 806,617 815,613 822,611 827,615 833,618 835,622 831,628 824,628 821,627 824,636 829,648 834,657 841,663 848,666 850,660 853,655 858,655 860,661 861,656 864,652 867,655 868,664 872,667 873,676 872,684 868,690 862,697 858,701 850,702 842,700 835,697 828,697 822,692 814,684 808,675 803,664 797,653 790,643 783,634 779,625 778,612 775,600 772,590',
    'skirtL': '648,595 630,599 612,606 595,614 580,623 564,631 548,640 530,650 515,652 500,649 480,645 460,639 440,634 420,631 400,630 380,630 360,633 340,637 320,643 306,652 297,665 291,682 289,700 290,715 294,730 297,745 295,758 290,766 283,764 272,759 256,757 240,757 224,761 210,767 203,774 201,786 203,800 208,815 215,831 227,850 240,866 250,880 255,891 256,899 249,908 241,924 235,941 330,941 520,860 640,700 690,620',
    'under': '692,606 690,630 672,655 648,680 615,704 580,732 548,754 515,773 490,760 470,746 440,762 411,786 396,800 380,818 360,828 330,843 306,857 286,871 272,887 266,892 268,902 276,916 290,926 306,936 313,941 600,941 690,800 700,640',
    'leg': '630,712 645,710 660,713 675,722 686,733 686,748 683,765 680,780 672,795 660,812 645,835 627,858 606,884 590,905 575,925 562,941 468,941 488,922 504,905 521,884 536,855 548,826 560,805 570,789 574,779 583,769 596,757 608,748 618,733 624,720',
    'skirtF': '650,596 668,597 685,601 697,607 692,622 680,642 664,662 645,680 620,700 590,723 560,745 535,761 515,774 500,764 485,753 470,742 452,730 430,718 410,711 396,710 386,714 392,707 410,699 430,690 455,680 480,670 505,663 530,657 556,653 580,651 600,646 620,632 636,614',
    'skirtFb': '386,714 380,724 376,738 377,752 381,768 385,785 387,800 385,813 396,800 411,786 440,762 470,744 485,753 470,742 452,730 430,718 410,711 396,710',
    'skirtR': '685,601 700,605 715,612 733,622 745,627 762,632 779,638 787,647 796,659 806,676 815,694 826,709 836,723 846,739 856,757 864,774 870,790 874,801 884,807 895,815 907,827 920,840 934,853 940,860 941,872 938,883 931,893 940,905 952,918 962,928 972,941 562,941 590,905 627,858 660,812 680,780 687,740 688,700 690,650',
}
# 毛束: 名前, 緑のすじの濃さ, 奥行き（大きいほど手前）, 中心の線（根もと → 先。x, y, 太さ）。a = 腕より上、b = 腕より下、c = 腰のあたり
HAIR = [
    ('b0', 0, -5, '652,438,30 604,440,38 562,446,40 522,456,36 486,470,28 454,486,18 428,502,8 410,516,1'),      # 毛束のすき間をうめる、奥の髪
    ('a1', 0.55, -3, '600,268,10 580,262,9 560,258,8 545,248,8 530,235,10 512,224,10 492,219,9 472,219,9 455,224,10 440,232,11 428,243,13 419,257,14 413,273,14 411,290,13 415,305,10 422,318,5 427,326,1'),
    ('a2', 0, -4, '600,300,10 578,296,9 556,288,9 538,277,9 520,263,10 503,250,9 486,243,7 468,241,5 452,245,4 438,253,3 429,264,1'),
    ('a3', 0.8, -2, '600,330,14 575,336,14 552,333,13 532,322,13 515,308,14 499,293,14 482,281,13 464,273,11 445,268,9 425,265,8 406,267,7 390,273,6 378,282,5 370,293,3 366,302,1'),
    ('a4', 0.15, 0, '610,340,22 585,348,22 560,349,22 535,341,21 512,328,20 490,319,18 468,315,16 447,317,14 428,323,12 410,331,9 393,338,7 378,345,5 366,354,3 360,363,1'),
    ('a5', 0.25, -1, '612,360,24 588,366,24 562,370,24 538,366,23 515,356,22 494,346,20 474,339,18 454,336,16 436,340,15 420,350,14 408,363,12 401,378,8 399,392,3'),
    ('a6', 0.5, 1, '604,318,8 580,326,7 556,325,7 534,316,7 513,309,6 490,305,6 468,304,6 448,308,5 430,314,4 414,321,3 400,330,1'),
    ('a7', 0.3, 2, '600,250,5 578,262,4 562,276,4 553,293,3 554,310,3 560,326,2 570,336,1'),
    ('a8', 0.3, 2, '612,206,4 594,214,4 576,226,3 565,240,3 561,254,2 566,264,1'),
    ('b1', 0.3, 0, '610,425,30 580,430,30 550,428,28 520,428,26 490,431,24 460,436,22 432,443,20 405,449,19 380,458,18 358,471,17 340,487,16 326,505,14 315,524,12 307,544,10 303,563,8 304,581,6 312,597,4 324,606,3 334,604,1'),
    ('b2', 0.2, -1, '640,434,16 605,427,16 572,421,14 545,419,12 520,418,11 490,421,10 460,426,9 430,430,8 402,431,8 376,434,7 353,442,6 336,454,5 324,470,4 319,486,3 320,500,1'),
    ('b3', 0.5, -1, '400,462,8 372,470,8 345,480,7 318,487,6 296,494,6 277,504,5 264,518,4 257,533,4 256,547,3 263,556,1'),
    ('b4', 0.3, -2, '420,452,8 390,462,8 362,474,7 336,488,6 314,502,5 299,517,4 292,532,3 293,546,2 299,556,1'),
    ('b5', 0.12, 1, '600,440,28 572,450,28 545,462,28 518,474,27 492,487,26 468,501,24 445,515,22 425,530,20 408,546,18 395,563,16 386,580,14 381,597,11 381,612,7 386,626,1'),
    ('b6', 0.6, 2, '520,470,9 494,484,9 468,498,9 444,511,8 422,524,8 402,538,7 386,554,6 376,571,6 372,589,5 374,605,3 380,618,1'),
    ('b7', 0.75, 3, '560,424,9 530,434,10 502,446,12 480,459,13 463,474,13 450,491,12 438,508,10 428,526,8 422,543,6 423,559,5 432,570,4 446,574,1'),
    ('b8', 0.8, 3, '500,415,9 480,420,9 464,430,8 453,443,7 446,458,5 444,473,3 447,486,1'),
    ('b9', 0.3, 4, '540,446,6 512,458,6 486,470,6 466,484,6 454,501,5 452,519,5 457,535,4 468,548,4 482,558,1'),
    ('b10', 0.05, 0, '625,440,30 602,455,30 578,470,29 555,485,28 533,501,27 514,518,25 498,536,23 486,555,20 477,573,16 473,590,10 476,606,1'),
    ('b11', 0.85, 2, '630,445,16 610,460,16 590,476,16 572,493,15 557,511,14 547,530,13 543,548,10 548,564,6 559,577,1'),
    ('b12', 0, 1, '640,455,20 622,470,20 604,485,20 587,500,19 572,517,17 562,535,14 562,551,9 572,563,4 584,569,1'),
    ('b13', 0.2, 3, '560,486,8 536,498,8 514,512,7 496,528,7 484,546,6 478,565,5 482,583,4 494,595,1'),
    ('b14', 0.5, -3, '410,470,7 390,476,7 374,487,6 366,502,6 366,518,5 374,531,4 388,538,3 404,534,1'),
    ('b15', 0.1, -3, '428,458,5 392,470,7 358,491,8 333,516,8 320,536,8 314,552,7 315,568,6 322,582,4 333,591,1'),
    ('c1', 0.55, -1, '660,588,18 630,590,22 600,592,25 570,596,26 540,599,24 512,601,20 488,607,15 468,617,10 453,630,5 446,640,1'),
    ('c2', 0.1, 0, '650,580,10 620,582,11 590,581,12 560,579,12 530,581,11 504,586,9 480,594,7 458,606,5 440,620,3 428,634,1'),
    ('c3', 0, -2, '660,600,14 630,606,18 600,612,20 570,616,20 540,619,17 515,626,12 494,636,7 478,648,1'),
]

# 部品: 名前, 重なりの奥行き（もとの絵の画素。大きいほど手前）, 月の光が透ける度合い, なびき方（anchor = 動かない所。skirt = 腰から、cape = 肩の下から）。並びは、奥から手前
PART = [('capeIn2', -8, 0, None), ('capeIn', -12, 0, 'cape'), ('capeIn3', -14, 0, 'cape'), ('skirtL', -46, .16, 'skirt'), ('under', -26, .62, 'skirt'), ('skirtFb', -10, .06, 'skirt'), ('leg', 6, 0, None),
        ('skirtR', 0, .12, 'skirt'), ('skirtF', 24, .10, 'skirt'), ('hand2', 10, 0, None), ('shirt', 8, .06, None), ('cape', 16, 0, 'cape'), ('collar', 20, 0, None), ('head', 24, 0, None), ('arm', 40, 0, None)]
WAIST, NECK, SHOULDER, ELBOW, WRIST = (700, 604), (706, 352), (642, 408), (500, 391), (376, 385)
TRAIL = [[(176, 782), (250, 802), (330, 822), (400, 842), (470, 862), (530, 881), (600, 903), (700, 932), (790, 950)], [(330, 848), (420, 862), (500, 890), (560, 915), (650, 936)]]      # 絵のスカートの前を横ぎる光のすじ
PETAL = [(327, 673, 17, 13), (285, 908, 15, 10), (536, 895, 12, 9), (565, 846, 22, 14), (822, 900, 30, 20), (180, 712, 16, 14), (470, 846, 14, 12), (430, 833, 12, 12), (640, 922, 40, 18)]


def poly(s): return [tuple(map(float, p.split(','))) for p in s.split()]
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def mask(pts, q=3):
    """輪郭の中を 1 とする面。ふちは、なめらかに"""
    m = Image.new('L', (W * q, (H + EXT) * q)); ImageDraw.Draw(m).polygon([(x * q, y * q) for x, y in pts], fill=255)
    return np.asarray(m.resize((W, H + EXT), Image.BOX)).astype(np.float32) / 255


def canvas():
    """もとの絵。下は、いちばん下のひだを折り返して、のばす。光のすじと花びらは消す"""
    a = np.asarray(Image.open(art_find.find(SRC)).convert('RGB'))
    if a.shape != (H, W, 3): raise SystemExit('%s の大きさが変わった。輪郭を取りなおすこと' % SRC)
    m = np.zeros((H, W), np.uint8)
    for x, y, rx, ry in PETAL: cv2.ellipse(m, (x, y), (rx, ry), -18, 0, 360, 255, -1)
    a = cv2.inpaint(a, m, 5, cv2.INPAINT_TELEA)
    band = np.zeros((H, W), np.uint8)
    for t in TRAIL: cv2.polylines(band, [np.int32(t)], False, 255, 44, cv2.LINE_AA)
    k = cv2.GaussianBlur(band, (0, 0), 7).astype(np.float32)[..., None] / 255
    low = cv2.GaussianBlur(cv2.morphologyEx(a, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))), (0, 0), 3).astype(np.float32)
    f = a.astype(np.float32); f = f * (1 - k) + np.minimum(f, low) * k
    wide = cv2.GaussianBlur(cv2.dilate(band, np.ones((25, 25), np.uint8)), (0, 0), 16).astype(np.float32) / 255; over = np.clip((f[..., 2] - f[..., 0] * 1.12 - 12) / 60, 0, 1) * wide; over = cv2.GaussianBlur(over, (0, 0), 5)[..., None]
    f = f * (1 - over) + (f.mean(2, keepdims=True) * [.60, .58, .72]) * over      # のこった青い にじみを、布の影の色へ
    y = H - 1 - (np.arange(EXT) * .42).astype(int); f = np.concatenate([f, f[y] * np.linspace(1, .7, EXT)[:, None, None]])
    return f / 255


def longer(P):
    """絵の下のはしで切れている部品を、すそまでのばす"""
    def cut(name, a, b): i = P[name].index(a); return P[name][:i + 1] + b + P[name][i + 1:]
    P['skirtL'] = cut('skirtL', (235, 941), [(232, 962), (236, 985), (252, 1004), (274, 1000), (290, 985), (320, 990), (340, 960)])
    P['under'] = cut('under', (313, 941), [(330, 962), (350, 985), (376, 1003), (404, 992), (430, 1010), (470, 1030), (512, 1018), (548, 1036), (590, 1022), (620, 990)])
    P['leg'] = cut('leg', (562, 941), [(546, 972), (524, 1010), (505, 1040), (430, 1040), (440, 1000), (455, 965)])
    P['skirtR'] = cut('skirtR', (972, 941), [(986, 962), (996, 986), (990, 1006), (970, 1016), (946, 1006), (920, 1022), (888, 1036), (852, 1024), (820, 1040), (780, 1048), (742, 1032), (706, 1046), (668, 1050), (628, 1034), (596, 1042), (560, 1020)])
    return P


def spread(rgb, inside):
    """inside の外へ、いちばん近い色をのばす"""
    i = distance_transform_edt(~inside, return_distances=False, return_indices=True); return rgb[i[0], i[1]]


def curve(p, n):
    p = np.array(p, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, :2], axis=0).T))]; t = np.linspace(0, d[-1], n); c = CubicSpline(d, p[:, :2]); v = c(t, 1); v /= np.linalg.norm(v, axis=1, keepdims=True)
    return c(t), PchipInterpolator(d, p[:, 2])(t), np.c_[-v[:, 1], v[:, 0]], d[-1]


class Net:
    def __init__(s): s.v, s.i = [], []
    def put(s, x, y, z, kind, u=0, v=0, thin=0, glow=0, bone=(0, 0, 0, 0), way=(0, 0), wave=0, ph=0):
        s.v.append((x * 16, y * 16, z * 16, kind, u * 32767, v * 32767, thin * 32767, glow * 32767, *(b * 32767 for b in bone), way[0] * 32767, way[1] * 32767, wave * 256, ph * 1000)); return len(s.v) - 1
    def tri(s, *q): s.i += q


def bones(name, x, y):
    """その点が、頭・肩・ひじ・手首の動きに、どれだけついていくか"""
    if name == 'arm': return (0, float(smooth(655, 612, x)), float(smooth(532, 466, x)), float(smooth(398, 358, x)))
    if name in ('head', 'eye'): return (float(1 - .75 * smooth(352, 425, y)), 0, 0, 0)
    return (.12 if name == 'collar' else 0, 0, 0, 0)


def blow(kind, x, y):
    """布としてのなびき: 向き・大きさ（もとの絵の画素）・波のずれ"""
    if kind == 'skirt':
        dx, dy = x - WAIST[0], y - WAIST[1]; d = math.hypot(dx, dy) + 1e-6; k = float(smooth(30, 470, d)) ** 1.15
        return (-dy / d, dx / d), 25 * k, d * .0155 + math.atan2(dy, dx) * 2.3
    if kind == 'cape':
        k = float(smooth(468, 585, y)); s = math.copysign(1, x - 715); return (s * .55, -.83), 7.5 * k, abs(x - 715) * .020 + y * .016
    if kind == 'hair':
        k = float(smooth(330, 425, y)); return (1, 0), 5 * k, y * .035
    return (0, 0), 0, 0


def build(peek=None):
    P = longer({k: poly(v) for k, v in LINE.items()}); src = canvas(); net = Net(); names = [p[0] for p in PART]; M = {n: mask(P[n]) for n in names}
    # ---- はる絵: 部品ごとに、上の部品の下へ 16 画素のばしてから、ふちの外へも色をのばして切り出す
    tiles, above = [], np.zeros((H + EXT, W), bool); up = np.max([M[n] for n in names if n not in ('head', 'hand2')], 0); up[:, :598] = 0
    back = cv2.morphologyEx((up > .5).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (47, 47))); back[:372] = 0; back[640:] = 0; back = cv2.erode(back, np.ones((5, 5), np.uint8)); back[372:470, 752:790] = 1      # 右の長い髪と、えりの間も暗い
    names.insert(0, 'back'); M['back'] = cv2.GaussianBlur(back.astype(np.float32), (0, 0), 1.2)
    lum = (src * [.30, .55, .15]).sum(2); fine = cv2.GaussianBlur(lum, (0, 0), .7) - cv2.GaussianBlur(lum, (0, 0), 7)
    for n in names[::-1]:
        m = M[n]; ins = m > .5; under = cv2.dilate(ins.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (33, 33))) > 0; al = np.maximum(m, (under & above).astype(np.float32))
        col = src.copy() if n != 'back' else np.full_like(src, .10) * [1, 1, 1.6]; col = np.where(ins[..., None], col, cv2.GaussianBlur(spread(col, cv2.erode(ins.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0), (0, 0), 2.2)); above |= ins
        fuzz = cv2.GaussianBlur(col.astype(np.float32), (0, 0), 3.4); col = np.clip(col + (col - fuzz) * (.95 if n != 'arm' else .5), 0, 1)      # ぬい目・髪のつや・布の折り目を、影の中でも見えるように立てる
        if n in ('under', 'leg', 'skirtL', 'skirtR'): al = al * smooth(H + EXT - 24, H + EXT - 84, np.arange(H + EXT))[:, None]      # いちばん下は、闇にとける
        tiles.append((n, col, al))
    tiles = tiles[::-1]
    yy, xx = np.mgrid[0:H + EXT, 0:W]
    def oval(x, y, rx, ry): return smooth(1.25, .75, np.hypot((xx - x) / rx, (yy - y) / ry))
    g = src[..., 1] - np.maximum(src[..., 0], src[..., 2]); eye = smooth(.02, .22, g) * np.maximum(oval(646, 311, 9, 9), oval(690, 298, 10, 11)); eye = np.maximum(eye, .55 * smooth(.35, .75, lum) * np.maximum(oval(645, 310, 6, 7), oval(689, 298, 8, 9)))
    gem = smooth(.10, .45, src[..., 2] - src[..., 0]) * np.maximum(oval(752, 429, 11, 14), oval(741, 404, 7, 7))
    star = smooth(.05, .20, fine) * cv2.erode(M['skirtF'], np.ones((15, 15))) * smooth(640, 600, xx * .9 + (yy - 600) * -.35 + 60)
    for n, a in (('eye', eye), ('gem', gem), ('star', star)): tiles.append((n, np.clip(src * 1.15, 0, 1), a.astype(np.float32)))
    boxes, ims = [], []; rim = circle()
    for n, col, al in tiles:
        ys, xs = np.nonzero(al > .01); x0, x1, y0, y1 = max(0, xs.min() - 6), min(W, xs.max() + 7), max(0, ys.min() - 6), min(H + EXT, ys.max() + 7)
        w, h = math.ceil((x1 - x0) * KA), math.ceil((y1 - y0) * KA); c = cv2.resize(col[y0:y1, x0:x1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); a = cv2.resize(al[y0:y1, x0:x1].astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
        boxes.append((x0, y0, x1, y1)); ims.append(np.dstack([c, a]))
    tiles.append(('ring', None, None)); boxes.append(None); ims.append(np.dstack([rim, np.ones(rim.shape[:2], np.float32)]))
    sheet = np.zeros((AH, AW, 4), np.float32); place = {}; free = [(PAD // 2, PAD // 2, AW - PAD, AH - PAD)]      # 空いている四角
    for i in sorted(range(len(ims)), key=lambda i: -max(ims[i].shape[:2]) * 9 - min(ims[i].shape[:2])):
        h, w = ims[i].shape[0] + PAD, ims[i].shape[1] + PAD; fit = [(min(f[2] - w, f[3] - h), f) for f in free if f[2] >= w and f[3] >= h]
        if not fit: raise SystemExit('はる絵に入りきらない（%s）。KA を小さくすること' % tiles[i][0])
        x, y = min(fit)[1][:2]; cut = []
        for a, b, c, d in free:      # 置いた四角と重なる空きを、のこりの四角に分ける
            if x >= a + c or x + w <= a or y >= b + d or y + h <= b: cut.append((a, b, c, d)); continue
            if x > a: cut.append((a, b, x - a, d))
            if x + w < a + c: cut.append((x + w, b, a + c - x - w, d))
            if y > b: cut.append((a, b, c, y - b))
            if y + h < b + d: cut.append((a, y + h, c, b + d - y - h))
        free = [p for k, p in enumerate(cut) if not any(j != k and q[0] <= p[0] and q[1] <= p[1] and q[0] + q[2] >= p[0] + p[2] and q[1] + q[3] >= p[1] + p[3] and (q != p or j < k) for j, q in enumerate(cut))]
        e = PAD // 2; pad = np.pad(ims[i], ((e, PAD - e), (e, PAD - e), (0, 0)), mode='edge'); pad[:e, :, 3] = pad[e - PAD:, :, 3] = 0; pad[:, :e, 3] = pad[:, e - PAD:, 3] = 0; sheet[y:y + h, x:x + w] = pad; place[tiles[i][0]] = (x + e, y + e)
    # ---- 網の目: 部品（なにも無いますは作らない）
    def grid(i, kind, z0, thin, cloth, glow=0, step=21):
        n = tiles[i][0]; x0, y0, x1, y1 = boxes[i]; al = tiles[i][2] > .01; nx, ny = max(2, round((x1 - x0) / step)), max(2, round((y1 - y0) / step)); ids = {}
        def dot(a, b):
            if (a, b) in ids: return ids[a, b]
            px, py = x0 + (x1 - x0) * a / nx, y0 + (y1 - y0) * b / ny; way, wave, ph = blow('hair' if n == 'head' else cloth, px, py); z = z0
            if n == 'arm': z += 74 * float(smooth(640, 330, px))      # 手は、こちらへ出ている
            if n in ('skirtL', 'under', 'skirtF', 'skirtFb', 'skirtR'): z += -math.hypot(px - 700, 0) * .05 + 26 * math.sin(math.hypot(px - 700, py - 604) * .012)
            ids[a, b] = net.put(px, py, z, kind, (place[n][0] + (px - x0) * KA) / AW, (place[n][1] + (py - y0) * KA) / AH, thin, glow, bones(n, px, py), way, wave, ph); return ids[a, b]
        for b in range(ny):
            for a in range(nx):
                c = al[int(y0 + (y1 - y0) * b / ny):int(math.ceil(y0 + (y1 - y0) * (b + 1) / ny)) + 1, int(x0 + (x1 - x0) * a / nx):int(math.ceil(x0 + (x1 - x0) * (a + 1) / nx)) + 1]
                if not c.any(): continue
                q = [dot(a, b), dot(a + 1, b), dot(a, b + 1), dot(a + 1, b + 1)]; net.tri(q[0], q[1], q[2], q[1], q[3], q[2])
    # ---- 髪の帯。もとの絵の 26 の毛束に、ほつれ毛を足す
    R = np.random.default_rng(11); locks = [(poly2(p), g, z) for _, g, z, p in HAIR]; hair = []
    def strand(xy, nn, hw, L, z, g, top, amp, ph, low):      # 1 本の帯: 点の列, 横の向き, 太さの半分, 長さ, 奥行き, 緑, 腕より上か, なびく大きさ, 波のずれ, 根もとが腰か
        n = len(xy); q = []; r = float(R.uniform(0, 1)); thin = np.clip(hw / 1.25, 0, 1); hw = np.maximum(hw, 1.25) + (1 - thin) * 1.1      # 細い所は、画面の 1.3 点より細くせず、そのぶん うすくする（点線に見えないように）
        for j in range(n):
            t = j / (n - 1); fix = 1 - float(smooth(0, .75, t)); bone = (0 if low else fix * (.9 if top else .3), 0, 0, float(thin[j])); wave = amp * t ** 1.25
            q.append([(xy[j][0] + nn[j][0] * hw[j] * d, xy[j][1] + nn[j][1] * hw[j] * d, z + 14 * math.sin(t * 3 + ph), 1, t, .5 + .5 * d, r, g, bone, tuple(nn[j]), wave, ph + t * (1.6 + L * .0125)) for d in (-1, 1)])
        hair.append((z, q))
    for p, g, z in locks:      # 1 つの毛束 = 根もとでそろい、先でわかれる、何本もの帯。1 本ずつ、先が針のようにとがる
        n = 11 + int(curve(p, 3)[3] / 21); xy, w, nn, L = curve(p, n); u = np.linspace(0, 1, n); big = float(max(w)); K = int(np.clip(round(big / 5.2), 1, 6)); ph = R.uniform(0, 1.6) + xy[0][1] * .012; top, low = p[0][1] < 420, p[0][1] >= 560
        for k in sorted(range(K), key=lambda k: -abs((k + .5) / K * 2 - 1)):
            a = (k + .5) / K * 2 - 1 if K > 1 else 0; end = 1 - (0 if K < 2 or abs(a) < .34 else float(R.uniform(.03, .30))); m = np.linspace(0, end, n); c = np.array([np.interp(m, u, xy[:, i]) for i in (0, 1)]).T; ww = np.interp(m, u, w); nm = np.array([np.interp(m, u, nn[:, i]) for i in (0, 1)]).T
            off = a * .40 * ww * (1 - .25 * m) + (a * 6.5 + R.normal(0, 2.4)) * m ** 2 + R.uniform(-2.2, 2.2) * np.sin(m * PI * R.uniform(1, 2)); c = c + nm * off[:, None]
            wide = (ww / K * (1.15 if K > 1 else .5) + (.9 if K > 1 else 0)) * np.clip(1 - u ** (2.6 if end > .99 else 1.5), 0, 1) * (smooth(-.02, .22, u) if p[0][0] < 606 else np.where(u < .12, .75 + u * 2.1, 1)) + .10
            strand(c, nm, wide, L, z * 5 - 18 + a * 3, min(1., g * (1.35 if a > .1 else .35 if K > 1 else 1)), top, 5 + L * .062, ph + R.uniform(-.22, .22), low)
    for j in range(54):      # ほつれ毛: 毛束に そって流れる、細い線
        p, g, z = locks[int(R.integers(0, len(locks)))]; L = curve(p, 3)[3]; n = 9 + int(L / 26); xy, w, nn, L = curve(p, n); m = np.linspace(0, 1, n); a = R.uniform(-1, 1); k = 1 + R.uniform(0, .10); c = xy[0] + (xy - xy[0]) * k + nn * ((a * (w * .5 + 3.5) + R.normal(a * 9, 5) * m ** 2 + R.uniform(-5, 5) * np.sin(m * PI * R.uniform(.8, 1.8)))[:, None] * np.minimum(1, m * 5)[:, None])
        strand(c, nn, R.uniform(.55, 1.0) * np.clip(1 - m ** 4, 0, 1) + .10, L, z * 5 - 18 + R.uniform(-6, 6), float(R.uniform(.2, 1)) if j % 3 == 0 else 0, p[0][1] < 420, (5 + L * .062) * 1.18, R.uniform(0, 1.6) + xy[0][1] * .012, p[0][1] >= 560)
    def comb(q):
        last = None
        for a in q:
            a = [net.put(*o) for o in a]
            if last: net.tri(last[0], a[0], last[1], a[0], a[1], last[1])
            last = a
    # ---- 光の帯・花びら・三日月の陣（場所は js の頂点の計算で決まる。ここでは番号だけ）
    def sash(front):      # 3 本: 三日月の陣から体をめぐる太い帯、頭の後ろの弧、すその輪
        for k, n in enumerate((84, 44, 40)):
            last = None
            for j in range(n + 1):
                u = (j / n) ** (1.5 if k == 0 else 1); a = [net.put(0, 0, 0, 3, u, e, k / 8, front, (0,) * 4) for e in (0, 1)]
                if last: net.tri(last[0], a[0], last[1], a[0], a[1], last[1])
                last = a
    def quad(kind, box=((0, 0), (1, 0), (0, 1), (1, 1)), **o): q = [net.put(0, 0, 0, kind, u, v, wave=e / 2 + .5, ph=f / 2 + .5, **o) for (u, v), (e, f) in zip(box, ((-1, -1), (1, -1), (-1, 1), (1, 1)))]; net.tri(q[0], q[1], q[2], q[1], q[3], q[2])
    x, y = place['ring']; r = rim.shape[0]
    sash(0); quad(5, ((x / AW, y / AH), ((x + r) / AW, y / AH), (x / AW, (y + r) / AH), ((x + r) / AW, (y + r) / AH)))
    for z, q in sorted(hair, key=lambda q: q[0]): comb(q)
    grid(0, 0, -20, 0, None)
    for i, (n, z, thin, cloth) in enumerate(PART): grid(i + 1, 0, z, thin, cloth)
    k = len(PART) + 1
    grid(k, 2, 25, 0, None, .1); grid(k + 1, 2, 21, 0, None, .5); grid(k + 2, 2, 25, 0, 'skirt', .9)
    sash(1)
    for j in range(26): quad(4, thin=float(R.uniform(0, 1)), glow=j / 32)
    v = np.array(net.v); lim = np.abs(v).max(0); print('少女: 点 %d、三角 %d' % (len(v), len(net.i) // 3), 'いちばん大きい数', lim.max())
    if lim.max() > 32767: raise SystemExit('整数に入りきらない')
    im = Image.fromarray((sheet.clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    if peek: im.save(os.path.join(peek, 'lady.png')); bg = Image.new('RGBA', im.size, (90, 150, 230, 255)); bg.alpha_composite(im); bg.convert('RGB').save(os.path.join(peek, 'lady.jpg'), quality=90)
    return {'v': np.round(v).astype('<i2'), 'i': np.array(net.i, '<u2'), 'ring': [round((x + r / 2) / AW, 5), round((y + r / 2) / AH, 5), round(r / 2 / AW, 5), round(r / 2 / AH, 5)], 'pic': (im, 90)}


def circle(n=256, q=6, half=1.32):
    """手の前の、三日月の陣。もとの絵の、文字の入った太い輪・星をつなぐ線・内がわの輪を、速さのちがう 3 枚に分けて描く（赤 = 外の輪、緑 = 星の線、青 = 内がわの輪）。三日月そのものは js の色の計算で描く"""
    N = n * q; R = np.random.default_rng(5); L = [Image.new('L', (N, N)) for _ in range(3)]; D = [ImageDraw.Draw(i) for i in L]; k = N / 2 / half; px = k * .0125      # 半径 1 = 外の輪、px = いちばん細い線
    def at(r, t): return (N / 2 + math.cos(t) * r * k, N / 2 + math.sin(t) * r * k)
    def ring(d, r, w, v=255, a=0, b=360): c = N / 2; e = r * k; d.arc((c - e, c - e, c + e, c + e), a, b, fill=v, width=max(1, int(w * px)))
    def line(d, p, w, v=255): d.line([at(*i) for i in p], fill=v, width=max(1, int(w * px)), joint='curve')
    def dot(d, r, t, w, v=255): x, y = at(r, t); d.ellipse((x - w * px, y - w * px, x + w * px, y + w * px), fill=v)
    def gem(d, r, t, a, b, v=255): d.polygon([at(r + a, t), at(r, t + b / r), at(r - a, t), at(r, t - b / r)], fill=v)
    T = 2 * PI; o, m, i = D
    ring(o, 1.0, 2.2); ring(o, .965, .8, 190); ring(o, .845, 1.5); ring(o, .815, .7, 150)
    for a in range(12): ring(o, 1.075, .8, 150, a * 30 + 4, a * 30 + 21)
    for a in range(48):      # 文字: 縦・横・ななめの短い線の組み合わせ
        t = (a + .5) * T / 48
        if a % 12 == 0: gem(o, .905, t, .050, .030); continue
        c = [(x, y) for x in (-.36, 0, .36) for y in (.868, .905, .942)]; w = T / 48
        for _ in range(int(R.integers(2, 5))): p, e = (c[int(j)] for j in R.choice(9, 2, replace=False)); line(o, [(p[1], t + p[0] * w), (e[1], t + e[0] * w)], 1.0, int(R.integers(150, 256)))
    for a in range(4):      # 四方のとげ
        t = a * PI / 2; gem(o, 1.10, t, .15, .030); line(o, [(1.0, t - .11), (1.10, t)], 1.0, 210); line(o, [(1.0, t + .11), (1.10, t)], 1.0, 210); dot(o, 1.0, t + PI / 4, 2.8); gem(o, 1.05, t + PI / 4, .06, .018, 220)
    for a in range(8):      # 星: 8 つの点を 3 つとばしに結ぶ。内がわは花びらの弧
        t = a * PI / 4; line(m, [(.81, t), (.81, t + 3 * PI / 4)], .9, 205); gem(m, .81, t, .060, .022); dot(m, .81, t, 2.4); dot(m, .70, t + PI / 8, 1.5, 220)
        line(m, [(.61 + .19 * math.sin(e * PI / 14), t + e / 14 * PI / 4) for e in range(15)], .8, 170); line(m, [(.61, t + PI / 8), (.70, t + PI / 8)], .8, 200)
    ring(i, .60, 1.5); ring(i, .565, .7, 200); ring(i, .505, .6, 120)
    for a in range(32): dot(i, .5825, a * T / 32, .9 if a % 4 else 1.8, 230)
    for a in range(8): t = a * PI / 4; line(i, [(.60, t - .09), (.655, t), (.60, t + .09)], .9); ring(i, .535, 1.6, 200, a * 45 + 8, a * 45 + 24)
    return np.dstack([np.asarray(j.resize((n, n), Image.LANCZOS)).astype(np.float32) / 255 for j in L])


def poly2(s): return [tuple(map(float, p.split(','))) for p in s.split()]
