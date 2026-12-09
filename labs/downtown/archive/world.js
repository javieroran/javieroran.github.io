// Archive, second exploration: the curating, written by hand. Nothing here is worked out by a program; every
// distance, size, pairing and silence below is a decision, and each can be changed in a line.
// A picture is named by its number in /media/archive (home-NN). A new picture is added by giving it a place in
// whichever of the three it should live in; a picture can live in one, two or all three, or in none for now.
import {photos as all,pick,chrome,clamp,lerp,ease,reduce} from './photos.js';
export {pick,chrome,clamp,lerp,ease,reduce};
export async function photos(){const P=await all();const by={};P.forEach(p=>by[p.n]=p);return by}

// 04 — Deriva. One open territory, larger than any screen, that closes on itself: walk off one side and you come
// back in at the other, so there is no edge and no end, only places already seen and places not yet found.
// Its units are a screen's width (1 = the width of the room at the closest the hand can stand back), x to the right,
// y down. Each line: picture, x, y of its centre, width.  Groups are encounters; the big gaps are on purpose.
export const LAND={w:30,h:17};
export const DERIVA=`
16  0     0     2.3
06  1.42  .34   .46
44  -1.02 -.86  .22
09  -.2   1.18  .62

49  4.3   -1.1  1.5
27  5.36  -1.02 .52
57  3.68  -.04  .42
12  6.5   -1.62 .12

30  -4.1  1.1   2.0
28  -2.72 1.36  .3
29  -2.3  .68   .14
31  -4.3  2.6   .58

08  1.18  3.6   .96
52  2.15  3.6   .96
50  1.9   4.85  1.2

00  -1.6  -3.4  1.7
46  .1    -3.06 .4
13  -.32  -4.2  .3

04  5.7   3.1   1.2
22  7.0   3.1   1.2
10  6.12  4.12  .3
25  7.92  4.25  .3
23  4.92  3.9   .16

24  -6.6  -2.8  .44
45  7.4   -4.1  .3
51  -.6   5.1   .62
07  2.6   -4.7  2.6

48  -6.2  3.9   1.5
43  -5.0  4.86  .44
11  -7.32 4.8   .22
53  -4.68 3.36  .2

02  9.6   .6    .74
21  10.4  .92   .42
37  9.0   1.58  .3
03  10.66 -.12  .3
56  11.7  1.4   1.0
20  10.92 1.92  .18

33  -10.4 -.6   1.1
40  -9.42 -.2   .4
35  -9.94 .44   .24
39  -11.6 .5    .7
32  -10.8 -1.8  1.7
34  -8.8  -1.36 .3
38  -12.2 -.94  .32

01  3.4   -7.4  1.3
05  4.62  -7.12 .74
26  2.5   -6.52 .38
18  -8.6  -5.0  .7
41  -3.1  -6.8  .9
14  12.6  -3.2  .7
17  13.3  -2.66 .3
19  -13.2 4.0   .6
54  -12.4 4.62  .3
55  13.6  4.9   .44
36  -2.4  7.6   .9
`;

// 05 — Hilo. One picture at a time, and at the edges of the room the pictures it calls. The reasons are kept here
// so they can be argued with: a gesture that repeats, the same light, the same solitude, a shape answered.
export const HILO=`
16  06 09 44 02      two and two: men who stand together and look back
06  16 09 04 37      a doorway; the counters
09  06 16 10 46      sitting it out
44  48 30 16 43      a body thrown into the air; children
48  44 30 46 11      the jump
30  28 48 31 39      running in the headlights
28  30 29 31 50      the same night
29  28 30 52 41      the same night, further
31  29 41 50 57      only the lights
49  27 57 12 50      the sun straight in the lens
27  49 57 20 21      the sun behind the tower
57  27 49 01 31      the sun under the bridge
12  49 07 43 45      the last light on the water
08  52 50 49 18      seen through a car's window
52  08 50 29 26      green through dark glass
50  08 52 49 31      two in a car at sundown
00  46 13 34 26      asleep, in public
46  00 48 09 24      lying down, the sea behind
13  00 05 23 26      the carriage
04  22 10 06 23      a woman behind a counter
22  04 23 25 37      a woman behind a counter
10  25 04 09 18      fruit, a man, his stand
25  10 22 45 18      a cart under an umbrella
23  13 22 05 03      the laundromat, its light
45  24 51 33 12      a thing left alone by the water
24  45 51 07 43      one plant, the whole sea
51  24 45 46 08      one horse, the whole field
07  12 43 32 24      a sky, and someone at the bottom of it
43  07 11 44 45      a man with his back to us, fishing
11  43 46 12 48      the beach, the barrow, the tiny figure
53  20 56 01 45      a building that is a shape
20  27 53 56 55      upward
56  20 53 55 27      the wires
02  21 37 16 03      the street walks at us
21  02 37 35 14      the avenue in winter coats
37  21 02 22 35      a coat, a doorway
03  18 54 23 02      yellow
18  03 10 25 08      yellow, and palms
54  55 03 19 14      a corner in Brooklyn
55  54 56 19 20      brick and a lamp
19  54 14 55 41      the block
14  17 21 39 19      bare trees
17  14 39 54 36      on wheels
39  17 35 40 30      on a bicycle
33  40 45 32 36      empty chairs, then full ones
40  33 22 36 34      a terrace
35  39 21 38 32      a street in Paris
32  07 33 41 35      a grey square
34  36 00 38 51      alone on a bench
36  34 40 46 17      a park
38  35 34 41 31      walking out of the light
41  31 32 38 19      the crossing, the shadow
01  05 57 26 53      the elevated line
05  01 13 23 26      the platform
26  13 00 05 52      the bus
`;
export const parse=(t,f)=>t.trim().split('\n').map(l=>l.trim()).filter(Boolean).map(f);

// 06 — Montón. The pile, the way pictures are kept: in boxes and in heaps, at the sizes they were printed. Each heap
// is a box Mar might have kept; the order is from the bottom to the top, so the first picture you see is the last
// line, and what lies under each one is what you meet when you lift it. Sizes are print sizes, in centimetres wide.
export const HEAPS=[
 {x:.3,y:.46,n:`
32 30
07 40
13 18
00 24
46 13
16 40
06 15
`},
 {x:.68,y:.5,n:`
41 18
31 15
29 10
28 13
30 50
48 30
44 15
`},
 {x:.5,y:.32,n:`
20 10
56 24
53 13
27 20
57 15
49 30
50 24
08 20
52 20
`},
 {x:.16,y:.76,n:`
25 13
10 15
23 10
22 24
04 24
09 20
`},
 {x:.84,y:.24,n:`
11 10
43 18
12 13
24 15
45 13
51 20
`},
 {x:.82,y:.8,n:`
38 13
36 10
34 13
35 10
39 18
40 15
33 24
`},
 {x:.14,y:.2,n:`
55 10
54 13
19 13
14 15
17 10
18 15
03 13
37 15
21 18
02 24
`},
 {x:.5,y:.8,n:`
26 13
05 18
01 24
`}];
