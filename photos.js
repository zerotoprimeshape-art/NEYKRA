/* Onglet « Photos » : photos de suivi (4 poses), comparaison avant/après et visuels Instagram (carrousel 4:5 et story 9:16). */
(function () {
  'use strict';
  var POSES = [['face', 'Face'], ['dos', 'Dos'], ['profil', 'Profil'], ['bras', 'Profil bras tendu']];
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var FONT = '"Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif';
  var CLE = 'nk_ph', CLE_T = 'nk_ph_titre';
  var P = { liste: null, prenom: '', f: null, a: '', b: '', titre: '', fmt: 'carrousel', cadre: 'remplir', vis: [], occupe: false, msg: '' };
  var R = { v: null, api: null, esc: null };
  var LOGO = null;
  // Logo NEYKRA + devise (PNG blanc transparent, fourni par Jérôme) : logotype en haut, devise en dessous.
  var LOGO_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAdIAAABMCAQAAABzcv46AAAni0lEQVR42u2dd3hUVfrHPzOTZCa9EkiFELqgWFcU2FVsiKwiirq6ll1dXdvaV13r/uzuYq9Y1t5BwYJlwYaANAEpAQKBBEhCek8mM9/fHzlcbgpCyATRnfc+PE+4c8u55+3f855zHCJIQQrSvkzOYBcEKUh7ROF760UhAXzWAAbwDZVdesYwMhHgZBW5AWlVLw7BgXAAfoTfPN9hzrScc5hD5oxwEEIILkLwU81c6rvUikz2x0cIDpyAg5VsoKlTTwhjAANxIMCPDx9zqOhSm/rTDxc+QllC/m62oRfDiUamn/y4aOQ7tnWZSz0ZjgMHThxgvtJhONHyt8NyKDJcFC5chABetlJMJdV7UUV7cAtzefOXpqTpPMd/eZOvu6Col3MaIFz8i7sD0qpRPIHLKKAA2WIIGZa3kMOIAPjNFU5z1UZOZ12XWuFnJKcRh9O0ZSX3Ma0T98dxJleRbhS0mSKe4+sutSiKS/kjDsDNtTyzG3cMZBwncwBhRk18VLCIt2kMAJeO4Cmclunczo8dvMH6pYVnfnPOiQMnfqooZjkz+IzavaKiydzBuUxAvLUX3qbAHaPUJK9K9LZG7vEz/iOfOe4KUKtOU7188nfhaNZKZXe5HVGaoBXyq1l++dSsIt2oqN2+90GVqll++dWkJs3TKEV0sT0xel7N8qlZfl23y6tj9Tf9oFr55JNfPvnVrE80TokB4tKZapBPPjVbb9hx7A6PfPLJq1Ldp3jR7Ue8HlWDmuVTvsZ2//sC6Ul9gJM4TuN3vMbTbNqDENFlebSQgLXKj99mn/fEjjXT3OV21DCNbTzJIBw4ET24m3TuYcsu78zibiYZTyLE51zDmi63x0Go5Z1+GplI4hiu4hCcyHi3elYzhXcoC2BEJ8Mle7SD5Tt39S0t3xDLpRQzuZv9mocLOY9QnIg07mULS3854S4m64JEruRo3uDdTgeJjlYqHwiqZT2hJhNUK4Y7bP+wBcOOVtc4EJvxBqQt33ImtzKecPOW84njNtb/5D2/4xaOsvK0Gt7kwS6G3p0BDeMZzTkcTZx1pokfeZsPWRVQyalhvZWUYBAEh01Ft3PHabADLIUGJ/HEIpyICP7E+7vo0a7SRK4iypKooTzMJeT8cpTUbwm/GMqtnM2TvEl5p58QSCX9lvEWY1ueL0s5HW2yUbVS0h2C0rgb/m73aCVXk8tN5vnhTGIol/LdTq8fz4NkWypayF28uhfhkZFcwbFEG3UWsIFneJ1tAclD7fQFS1sZy7Y56A7cwNmOb06yuYAJRskHMpYnurFPfs/DJJo2tXjwUTzGnyj4ZeSkR6hOfvklW6bQoE91XCfyhBetHOSOvZBb/FzHOVqjJiv3ytEpCu/gqkT9TZWmP3xq1FwdFcA2xOpVK7+8od2vETpMz6rUliE2aK0e0n77aI+69Yq8RnLeVVi3ved3WmtxpFZe+SX51KCHFNt9XxfIhx2pBtNNjfLakv8ivaYTOxTD9sfz/xNKikbrQwME+eTTZt2hnm2uSNczqrBUpEJT1C+gLbAr6c1tfhuq+7XOBtt4tUb369BuFP6uH8eryLR2qZK66R1D9Y3FtWrdoWnyyyfJp1Jd88tQ0pFqMgo2X8/akECfmlWoKRq2G894zlLSf/6qlRSl6GE1mh5qVr1eVYrt1wGapQabzb5RCQF+f6xesZT0dtv5nrpeaw3W2sLBUj2pIbtpZH++4zBtNP21Qj265Q199K3xnX75dY886qVZFo+qdcEvQ0m3BxwfKF4naJqKzZkWdhfoLg3exdDBDk96169cSRH6u/Kt723WxxpifNVozbdMXJNWaVI3+LAYvWQp6a1CyKPeukQL5bXe7VWxpmrMPq+gKExXqMb05CxFdsMbsjRNPuM3a/W4ZUznW65pm07b94dgWg+kzGQxIznLIIMOIIUbOJUPeINlu4E4OgLUlmjSceAyAw7ONoihDADgML86Tc3L9rqWFmpmBQ3d0E+Ps4bb2N/AJMfxLncznUncQLaB33zM5F7mdguX/La/PAxgLCczHLfV92V8yPt81cW6pt2rN0ozwzs+U/GFVRXmsAFFMjVifiNl2+uTojmCvxJhrvq+Gwoakrid4wEnfny8zz3m/Bpu4VEG4AAS+CcVfLGvo7utR7aKmcpsjuZafmNQUxcDuYaJPMeUnWC+rk6Mju0e/ZZ/E0oIIaY6ZQfIb4snrMIzp804yBLhrUzqFpC9lmks5d+cSAgOHAzgAU7lOCJNG328wF3dhBvKpqQ9+Qfn0JMwGwr+OXexnKq9giJP4ha8OAEfzUZJHVaZoNMyrTJqLCMrLsPFcKIJwwH4KObdgLfPzT85k1AjO0u4w4b2f871vGyGqAbwJOfw/b6M7h5phbvTFWc730NX6wc1WjCET359p0kdVqu8ZoV//xegVk00mV9XKo7yNLQbQ7WeethARH5bS5u1qTvBCEXrOTXLL0mqNyGuz4bLz+kUKt+14wZTibWzo4V+uuJo+2jCwwFPDSJ1q40rK3RguysuUJnJVX1a3MHvXTyc3eBB7YEUwDae4AIms8GURYP4DY/zFCcS2+2zcpoCMOLqC0DF0c6piDu4hlX4bWOz4gf+xtN7aTzUbfrdgc8aARzBGzzEmL3yfu8uvIbfFgR35GP85m8v03iikxMXdk1ncLn1dy7XsqTdFW/yGHWmYmo/biWTfXaqmr0QQW0UZQl3ciovmkHwlqqkCbzCUxywk4qjQFFoQL7R361CWsELXMBXtrLyTzmVadTRvdMUHa363csXXMXX1rfGcTav8xBpe0VRd1QS7fyw4wf2w4mDZlZyM5ezNsDtGsOdJJoequcOZnZwTT2PMgPw4ySEcdy4L+ekP5VHNrCMK3mHvzCaJJOhxnEGY3iJV1jeTkkDlZMu5lo8hBqh9FtT0bCAIqdVFbsj33FYtbIgyinqdiFdwBMcZdpRzL/Z1O1K4bSZoFLm8hJfUcZbnMNF9CUMcJLElYzkUT6mtFvbsp3ntSykwcINfIYj25WxD4NM4el2WC2HPKCWPL5lacD7LIwjeY5UM6mxmn/yxk6uLOUaEk35ZigXspHHAwhfBTB2HqF6E7lPbZWTtj6SNFHTVG5lEj416gfdoIFC6B0rL7r9f2AIpvXxeyu/2qIx3f62GL1sDcHM0kk2hMCtYXpQm2wYQqne0Eh5uq0t11pFAas1XEnqoSQlKVHxilWMohWjGMUoVsP0oIrNQIjkV7MWaqwSd3s2UedRlgXyyS+pWeX6xy56YD9bqUOR/iT3vjhOerilpO//hJK2TL06VfMsqMKnZjVopf4q9KalpLf9zynpWEsptujobn+bveLoxna/huu3+sJMHGuZBrZJ13fL+GNrJV2xi0mBHo3XCiM3MgbkGkV3E6D3tSleaJZXj+1CpluKBjcZ6fUqV6P3TeDIuZuZZQ1TOZ07WU0DwoGTUAbyGDMZ0g1Z6S+Fmq1s0M/eXXrK1UGW9RWncIOBs8BFGnfxEePaQX2BTZO0C5ivgRmcyQdUWVPb4vgnD9Iv4G3K4AVG4jIjszO4azfGi7/kCopNf/VhCkfse8DR9jE2R6v59TujfP7JH3iQHGtczMmxDN2te3+dpE7Noex+LKGGJ7iAKRSaceUQRvMM93JQN5inzkjkci7mRlZaMFI45/MqZxIVwBalcT9jrd75lKt2E5X4gKvZauQ5m0c4cl9T0s5XCy3lHsbzPLXWBDJHcIm0vaakjl3yq5EFXMNZzLbmeKZwITO5KsD+tNmCgnZPcrbxDGfwrmXeQzmUJ/g7noC16DomWNMWV3BzJyCp97iPWhMfDufeQAzHhAQ0aHJ2eiCliVyu4hMu4VBiLU8cSCUdwnFg1hZyWoitw5qluAPt3T7Df/t03u2LlPmoZ3oAFtvatZFz7tVw179bBrGBrzmT87mIPoQALhK5l2N5gMUBm9nqt+TGv9uDXSs5n++4lGzD1Tj+zv7cy9IuLhkHkfyViwjDifCzmX9YYw+7J9GvMpQLzPjFSB7jYgr3HXT3twbbkmZ0ulall87VZ2buRUvqfXeAWjVJtWqSV81qtgEhO45mNctrO5pth1deNalBuTpgLwBHJ1jAUV4XVonafeBoR4H9bbs1W/gFVdtmNhXogYBNnvurkRuflql3J+7zaJTeU52tVat0dRexXo8uts3izdPEPahgStVUq0bJq9eUse8ARzvsvzrtCQp5mdO5lNUBD/a8uHDhskZE2w+EO80V9uuc1vkQQvZS+Olvs15U969A11HFz87oOy7jHFZYkUgKV/EOJxMW0ETJ36mykQa+4RyuYbNVBtGfe3m+SyHmaG4kypRObONa3tuDCqYt/I251soNE7mua/lyYJXUa8LDPROxSl5gHHezhoYAiqkzIBi4Y68oqc8E2b5urnDaURfWohS7V/RYzwecylMUW2sXH8DrPMkRRAZASXde+rerVj3NH/iEOmN2Qjid95hAzB61ZDj3kGEKW+p4gE/28IvyuY31pvLOxflc1pUsPiSgi0n9aGzQ1j0WsjzuZSrjmBCwqWEVLCLU5MtOa2kxfyvvuKO2yGEzXDIDAj7Ku5zn7A5VsZIQhI+Sbi4IbDEJW1iPHx8hnainWsc/mM6F9MGFHx8wmJt4kaldaksla3ECTWzYoyXfvuUvXMjv8ViT3S4nilfo/MrR1+JkFS6Eg+m80AU+fMNNXEck4KWZU1jF9D1G+BTYWXehOHBS3+Uisl442BqgVsVZYFD71QHboqmOdgGocODv1GJq7HERWry1Qn1lwMvE21MMUeb7KjopjOGEW5W0fpw4usjvCOLMRLWmLjwpkVBrbXs/Lkro/GKdkbYl0cu6zIM43AZ8BN+eLxnvCG7YFKQgEdywKUhBClJQSYMUpKCSBilIQQoqaZCCFFTSIAUpSEElDVKQghRU0iAFKaikQQpSkIJKGqQgBSmopEEKUlBJgxSkIAWVNEhBClJQSYMUpKCSBilIQQoqaZCCFFTSIAUpSEElDVKQghRU0iAFKaikQQpSkIJKGqQgBZU0SEEKUlBJgxSkIPHzLI7deepBFhWsCbLhZ6FB7M8KVvwKv6w3AwmhhB/3wiLj7MZ6yk2B86TJDCNhLzY+jYeYzKBdXHUwt3D2T+w40o/JXE/ir1qdBvMkfycioM+M5kKeY/Svrq+i+TNv8TxP8CIH/OytieVmXuaEwCnpBTzHqL3W/Ciu5GCm8PkurjuVyzkb905/H8tlTCLpV62kY/kzp3R5xxXarEKfSS15dG6F97g92qApjISAbOy0O3Q0d9KDZ7iSF7q85eCekKcVnzI4l7H0D1S4G81o4vfKdgotdBrncz/v7nKXlXmkMPUndsJczX+Z/bOwY+/REt5lToB3SI0ik2py6cw2DvfSl1uYR2c3W7iLfly5V9KaeH5PEo/xKFU/C6cmchmzediS1yLeoMcuHdFuK2kGA6kP2LawuyI3BVzKp9Tu8soZfPGTivw539MYsO2d9k2azcKA7w2TTgK5ndpvpy/jKNmDnk7heIqp2Ss9FccQmpn/M6loBOMZwXzbdmXbuA9nV7f72qGk/Unl2w63y8mgLxFU8SNewju8IoFUSigkizRCWUe+TRkTqKaGLHpQbAVXkQwklCYGsbJNat+PVJyUk2uYGs4AfPxoPS2DTCIoY4XZ/iaMPiSxziY6yWQSSTObbK2AFKIppIph9KGR1T+xvbqHfiThI5ctJNBg2pdEGqUUWKFiGs6deIYU+hBJLTmU2c72JAsPzaxni83qp1JIDQcRTz65JOOi0Ga2UoimnG14GEgIa2i0fskinVCKWd+q9zJJx001a39ia6BMsnBRwjL6E0WOzShH0p8EoIC8DgxCOP04glhWEc7+eFlvtWYwqYSygRySaGxn5GOI40jiWUYo/WliIxBOEg1sI4VsGllmnuQhk3hgA8UkgdluKYweOCggmX5EU8KPtl6ARNKJo461VABukjmIVMrwchDVrLWu6ks09eRb/APoQTwFhNCfeNayEUgkiWLKySKLWtZQDkQwgERqWNHGyGSQjpttrCCBVErZCvQik/74qKA3bjZSBsSQQaXtvRH0JZlQSlht47SbRLxsI4O+RLKVla2+0rbT96Xy6rl2O3RH6Cx9ryo1qFoP6TZ90eGe11dog67WJVqsQpXoa51g/XKiPtNJOkXzVKCnFCGEhukx5apK9crVPbY3pugW/agq1SpPD6uXEBqhZXrW/B6u67RAZarVVv3H7Aidqfe1RiOs1p6hz1SoKlVqof5i7fkcqWc0R0fqH8pTg6o1WwfuZCvSbD2qDapXgz7V7zVVF5jzlytft8lj/jdKczVD0R3sEj1Bs1WqWhXpNQ22zh+tD1SiWpVotk62do6+SSt0vh5WoWo1U/31npZqvHVPD72urzRCaKC+0hcaaM7H6CotUa0alKcpGmbORulcfa1y1alE7+zk68J0ir5VpaqVp3P0iIp1nvXbMD2l9apSvZbpJsW2u3eklitHDSrRGm3U60oWQr11n9aqXk1aokv0sW5tt8v2eVqhPNVpi5ZqtR4yvbFYt+sELVa1Fhk+Z+p+rVaFyjVTo/W6Jpv7h+sLPaWR+kwVatRW3WLxIEwn6mPlqUxFeltZQkdqkfJUo3LlqVD3mqtO0FRtUY1KNVeXK85q2b+0RKP0tLaqSbcrXOg+LdUoXa0VqlORXlUPZehf2qQKbdXT6mHdGa5J+lKFqlaBLtbtKtBFQnGaqrWqU7OKtEFrdZJQuK5Ujq627hykJ7RRtWpQvp5StnV+vObpRp2sxapVk9ZbUmeOEAuFGorY0CaYCePPXE0Tb1NKfyYSRlUHAICHwSQygZ4s4H0GcSw3sdZkO4eQxensz2ZyDSA+hlvozZd8TwR/4CKqmEwTMJDbOZ6VzKCRAzmRDykEjqc/H5sc6i5OZwFTcHII/Q2UlMlQys3+mj24nj9RzsfkksUY7iSKp6kDEjmCaG4jgy8o5VgO5c9c3oGfOZx7GcJ83qQXv2UyUebdHoYRTYXVO0MZxIcd+Jsx/INmJlNKFgcRbdp9Npfj4g1WMYhTuIUS5gAJHE0yl5DNt1SynBrEANKtZ41jJJ+yBMhiP76iwnzjXZxCPs9SRj+OYx1raCST6xjHBh6kmjEcTyx/aQcJRfInrqOZdylgGLcTQr3la0ZxB4NYwAJCOYXrcfCvNl/nYw4jEMtYj5vZVAPDuZNRLOJtPJzEHcST226z5QrmcgxeFrERmdxsEP0ZxWlU8QGbKQcO40GGsJSpRDCG54jlOXP/APbDyWTqeJRenMgVLGM64OYs7qCa19hEL4YSAvhZyDASWcQaIpgPxHMxF9LAO2whk5O4mRAeNr5rKHHcSybfEcJy6olkONFcxwDm8wHjmMAmenMwH+PlKCYyl5dMP17BhVTzBhUcyu2ICPKBUPLwkEYps2mghnWE4eE3JLDO6NIx3Eof5rIEN0dzFjH8nQLAwwkMoYaLWcdjZDCWK/m6FVpgtDVTs1StM9rYwd9ouRZrjOIVpXQ9qRrNUb92VjZFn6pcOfqLesijNH2uYp1jfntFW7RO1ylNCYoRStMsrdM5ShBCp6tAXylVCD2uMr2tgYqUR+k6WQlCkZqmUl0shI5QiX7UkUIoXtnGH52rzZpqnnaZirRMY5Uoj+J1vWo0S1nGH5epWt9ptOIVpbNUplnmHvuRqLdUqceVqSgl6gpt1QYdJ4RS9ZUKNdG68inV6Y4OfNULWqMJCheK1EDjVU5VoZboJMUIxelZlelaITRYuapXsa5ULyUoWhF6UE2620QbafpCOTpFCP1NZXpccUJu/UO1+lgHK0puJegcHSkUof/TVr2qIfIoTL/RahVoTLu2HaMN2qTzlaBwpWiyarTc8DJNn6lAf1OKwuXRudqm75XR5u5wZWumGnWmYhVvvNmLKtN/lKUIRetsbVKTbrCihB2R2GCt1QYdrWjFKEzIrQdVro16XH2UoDihNE1Tg15Uf0UoRuNVoEpdYu7/u0pUrlc0WFHqrWlq0p1CHqVppup0nSKFwo03ditaL6lEkxStOIXLrUtUpEUaqyi5FasrVanvlWY4+oNqVKbzlKxkRQplaJnKla8zlKgIXa0KlWqhxilWCbpP1XpAkULoTBVooY5VtMKVobdVrzwNEkJxukwVmqneileMiTTmaJ35dT/NVr7+pp7yKFInaJ2KjL4l6wvVaZvuUboilKpvVKFxHXnSJNKotOVLLbp/Mencx38BqOFzTmdrBxhjEul4eZfXqQE2s4QR9AYglaG4mcZjVox9FsN5kveoBzw4EGE4gaM5g23cRg4ABSaKT6QvdWw0WV08640/KbdQ6CzCyaUMSOGPhHCX2UC9gS/5O+kkswHoi5ti7uNrAMpophlfu+8YxVGs4UE2ATV8SwUO854kelJjgSxuhuAz9rFt9u6imnqg1nxJOucTxfN8aDxyMqGmz9PphZ+3eZQdW7i7yMBDHXAsw5jHIiCWg4mg0EQbk6hgCosAaORVALI5nUoeYCUQRjgeXO12Wo9lIom8zntUA/V8yAVsNnnfxRzGWzxLPRAGOAlvV+RSTzRplLPRynd/xwls5k42ADCXrSSypl10UUcferKBzVa2Gs0AnKzjfgszOJzD2cwU49c/5QcOMTyHgXhYy21sAFyU4yAEcBBJT0KppBaoN8BMI9EMoJxc866B/JFQXjUS0chMriKLTDYDA+iFl38Z79hydTJhPMFbRkZ8uHiIjwDYjIswHEA6fySE9/iGBiCfFzmGrWZsoYlMYB1FVsSVQQrFppfPZT/e5xHzyyLWM4phfEADPegDfMu9VAN+KtpuZr2dGdnEs5bNrTp4P0ZTwBc2PDCEvA5AiQxiyeMtK7X24jc7Z2eRShEvWyqayngacTAWB3EM4Rjq+A8FhHMKMUxnPW1rYlIoMl2wljz6cxMvsswyFGEMQ6w2Y4lZLOZT694m6k3HuhlMCHOZa32Hiy0dfMcpeJhpiUcicaw2gXQfolhrbVqfRBoVVqhop2Ucwm2kMNdS4cHsRxHiFCJI5iiOZjlfmb5ws5TnbXcX4SUFD5DGWHx8RhEQSxrN5BKKh8PoyQoWtHnr8aSwlKEMIZQsxuLhXZa3uSaZw6hnhqUqQ3EZgGggJ9NMFaMJJZ7BnIKfdztAfZOIsUGCYYzDw2yjohBJNFWtoDosnkeQb0NbE0hBTLN6M5wReJhtgYOx9KLMPDeZftTxqPlfKPE0sQaop4w17MeVhDKbVewoj0mmwOLgkfShwCQsLUGj35L34cSyoFXvDyKapZbSJhPK10a9o8k23IEBDKCCWZYaZuNmnXEdoaTj53tbyjiIeOZSBWRzPFVMZcce8s04CDXyGEMJrxjexNCL0tbAZoilaOGsprhV9x5IOjMt7xrBfjg6LCIbTAxf2BSsN41GYfsSwWwbCprNQEI4i9Nw4KOU7/iY2UACh9HI0nZ2eABxzDGtWsNN3Mw4DuMbHmGZ8Uzp1LIKcHMMYfxgU71exJNPIxBBNn7mWb/th6+dEEM6h1BufG3LV0Sy0VjB/kSb7Knlq2KsnLs1PU8qJ/Igy3iZd2gEhhGJj+sQTnxs5WneYSkQxQE4mWsJecsXbqMHcWxhBCNYyyc0AfH0pIx8hIP9cbOyFUYJkYwklP7cjQMoYxVP8XG7reizSWWz6TWI5CAghzqgP31wcjYT8RFCNSv4iA86GGjpTRirLGy/B4dSbzMXqUSzuYPRajf9EGttqG8qyVQy1+K1m/44mWOp8RAyWWv+l0oKm5ltqXcGlcY4lvAQsRzB/5HHk5aDOJhYvrKcxXAimGWpLETioQkBERyI+NIyFODmIBzMtozTIPx8ZPD5aAYgg64fTE8W2rg2EL/Vq+GkU9dKQ4biZj1NwAiyWW5dCR4iaGILDcAAolhi9eVQMsmxtdpS0jCyCSGnFczsZgAuiq0xniSGU8/KdmyIJJtw1lj3pjCISqME2ThYYoOaM4ggjztYjwcvhZbnziCD6nbPjiATF7mGYU28zWLO5jzOogeTaADS6EEh64BoMlAr+zMQD5soAWLpTQ2bjFhE0JdGm/XdcX0am22DRENxsIk6IJJ0QimwhlSOJJK8Dse+VvJXjuavHMT+VDEdGEw4r/ESTkQ9hZZYeEijkRXGBmOC/C30ogcx/BEPzxizl0gsmynCSyjZONuoKCTRh0pu5QfC8FLGlg5bNoRY5llGOIne1Bm/l04YudzNFpx4KWTLTupd98PDD9aze5JGg60thxLHl60GnbYLbh981oBai7eLYbVNnXsygEYb70cQyUbThnTiWGOpbw/i2Wo5jXmcwXgu5mDuZhvTzVeGsdoyMOmEthqcG0wcqygAosiimqWtwM8M6izTHU0fGq1oKIYkaikCIhhEJDmWuU/mAGos1UsmmcJW0WAKTWwCwhiKmypbW1JIppocwE08LtuA3QCijXNpo6QhZFHfBg8Moyd+ivEa0b6Qwaxtk7VuH8lstNmIo+jDfHKAWPajniKbf4zERQmLWtsJwI2D+nYBaAz98bPJxuB13MmXPM9hDGMBMJoYfqAYiCAGvy2oSuUovMylHEimJxWWQUinLxUd2PwEQqm1DEo/RtNsVDmSvvit3hnIBMQ6mjsU5QqmspwHOJbD+Jx6ooAtzO+gMiaVSpO3bqdaNpFNFMcxkpnMsEY2w1hPMfWE4YF2vRRGCHUsY+EuhtlDKLFYfzgZlFEIuInGQTHfdhiq2imLWpuXiCWOEsvE9GY8LtZ3YB560pcqm+CG0ZcQ1toq2zyE0WTxY38m4GWjkZkDcdvGhwcRxSJbtFfJq/zA0xzMgcykiVQOotFmOMLA1qJYfo+L+RQAafSmtlXcmEYWFZZ0Z5BOkZXQpBDDJrYCIUQD20yLwjmH/pRZhjeLOBbYviyDAZSxxuTQLuptSMEhJLGUHCCK/sA6I3keDsBnMzRg1e6m0odtbbyLr1U10HguwsPqDliZSAYixvyvD2fj57+UAQn0o7RVQFeGjxgzNGGnKuoJIdxi21AigHgyaDCCHGkN/SynEp/53ME4jeBUU4qbntYTj2ME6/mIGiCNaPItBgykJ1vbBPYtKuKz+iOGK+hPtXm2AzcuIzaRTGIgTa1KC7YboCjzVzFbcBuWlAE9Oxi26kFPa+hoB8iyATcncgmVPG8CxDD6EcJqKgEf5ThIs0SwHzFANTW4d1m73Ijfat9AziHKxDGNbKaRaIt/7LRQvCclNrDMiw8XLiMBNzOEen7o8L5EymymPZQB+Flq89bV1CNT7xrJefTHxzrqjL/zkWPJ4SFEmGE8t1XLvZFCfDTSBKQxoFVeXEYIA/EYN3AiY9jMNJMKJVDYylCnkMRmq51DSWaTZZZTiGEFWwEvZfjJNJJ6KOcRQpGVWvTDY2XWLUqbxmbWAY1soJkYk4NCf07DxZtsADykUmdwFUhkGE3WmzMYQ9p2T5pJTzayP1n48RLCVhZTRz4ujmAIWziG63Hj7xDRzCQWF9dQyhJiuIxDWMwMGoBEIm3K0eIJy8jiTKZQj5tUDuRjNgH55HEIE9hAMxmcy/5cQC5JxLLJeN3L8DGVBqI5l37MYw2QwFBqTbeU8w0jOINFrMXNb7kOB5NNnN8bl5XcQyYh5HdQjriOSlI5lemkcBHjcVJkMhQvFfgYxSyamcS5NHcIG03kQF6jCC+j+R3VLKQRWMJETmAO39KIh+Gk8wKNQBIRLG2jpLAMJ2fg4QWD34KTFOpNGOblR8ZwEt+xDA/HcSY3MJ9CFjCEK6mkAAcJHMJCFrdrXQ5VjGACc+nDzexPiKmIgZUUkcm5TKGWcFI5kKltAMSWcrtYwjkQD0n8QANbKKUXE8gnmcs4FS+lHeIVTpxEMZhyerKKakJJpdYSyRZVyuNI/kQJ4ZzLubioNzyPIbmVF06h3jiSP5PK62zFzbEcSan53gSiyLNBXks4leM4k1n4Gcu1RPKoAQ+TcJPXqk49mVA2WjKShcuWOqXhZzl1QD1raGQEY1jO/txIAm5bpBcD9CcNt4m7WuqOak1wXsVQzucdvPTjRg7nPYMjx5NIsRVbJpBCtdGZNJ7hMB7njhArf+vPI/jx48XBKywGPuJkDuVlKujJcgo4tFXn7oj03awgmmfJI4peLOBuI8LZeMhvlafkMJlruJTjqSGCGDaZ4Z0SHmQy5/BbvPQihCcoBrJI4BuKgWhGcjh/pIZoMviRh6gGksmmwurMFxjGGF6mAA9p5PEAr5ugZBBihemsKA4gjLwOgJE1vMZfuJXzicHLO0wix6DIZUznSE5iIA7imctRrG+XGUYyiPMZz1Z89KGOO5kDwGeMZhz3k08jESTxscG9BxPFqnbwTh41xJPLi1ZQG0EmFSaaaOQdjmAET1JIJHHMMwL8LIP5Da9QQggxwKUdcGkBs/g9j7KVZNbwPSeyxrxjFf/mWs7naOqJJoINNjwUWw1qDifwJGXkcSZQwBSu5y+MIZJQXmIiuR0GzNvI4wjup4xKzqKaXqRRYkuOoIJpDOdsDiecWL7hCCqNj8sgizKrpzPpSxnrTfHMH5jIVjxkUsVTzDNIv8cMx7XQNA5hLPeQD/ShhH8yhTognGxCWuXJ4QzCxXor5ByG1/KJ4RyI14oyP+E4DmcylaSxjG+YwFpLluZyARMYDjzLFCI5BBe5JuJaxBOcxzWcbpT+Ve43788inrVWZJdOEjnmm/txMM04wHVHiw3I52u+5TvmMI/v+ZTNQDFzqaSGAt7jccpZwYcdFC6fxVAe4nHcRFPMGzxspd+xVPBpKxy1meUspBYftaxjBi9YH7+ORdQTQiXf8IgZzYujhE9ZDDSxnGrCaSCfN3mEhfiASHx8zRwTOlUyn3yaqKeQGUy2YHIXUazjI9MNYUSSw0cd1u4uZSteKpjLA8zHyXQLl15PDg7qWcnTzKCSGfzYZpzVy2rW00w95XzKQ3xiGF7J92ykCT9VLOFtXjGqkch6Pmqn6rVUs4wpfGPL1iOYx9cGGdjGfIppoI4feYnnjcUtZiGF1FJGPl/xIt+1C8WhhuXU0Mw2pjKZrWyxBkF8rGARjfioYh3v83yHptjLKhrwsp5p/AD4WE4OTTQwn0eYgZePO/Sk5eTQQD3reN3UALmYZeG1LZRLDn6aWM4jfAh8wnc0ANHAl9bXRAFzmU0jzSxnE04cVDGTf/EJNYCLWEp43xZwVjCP9TRSRyHTeMSS3lASWc90GzISSjS5fGTORNCD5cwwJtRFHCv41KQfJSygika2MJ1H2MJGPrDijkKKcOJlLtMpxU0iuXxk0j0fS1hBPU2UMovHeM2KMGNp4jML241DfMFcGoF6HKzkdbY5RBcntb5Hb85nDuDp8lwUD+pAwAI4x51f7Oz8fYLcP8mdwN/3S+Szq6tzXgj48inJpJNvbEnXp4vt6gm/XEFv+lWIYONevi/I54AsRNabSDOpJ0hBChL7opJm4WXt/5ClDFKQ9jp1NSfNpE8HWGeQghSkfUZJgxSkIHUz/T/BMZ11uLXfaAAAAABJRU5ErkJggg==';
  var st = document.createElement('style');
  st.textContent =
    '.ph-gt{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 8px}.ph-gt span{color:var(--mut);font-weight:600;font-size:14px}' +
    '.ph-g{padding:10px 0;border-top:1px solid var(--line)}.ph-g:first-of-type{border-top:0}' +
    '.ph-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ph-grid figure{margin:0;position:relative}' +
    '.ph-th{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;background:var(--card2)}' +
    '.ph-vide{aspect-ratio:3/4;border-radius:8px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--mut);font-size:12px}' +
    '.ph-grid figcaption{font-size:11px;color:var(--mut);text-align:center;margin-top:3px;line-height:1.2}' +
    '.ph-x{position:absolute;top:3px;right:3px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:16px;line-height:1;padding:0}' +
    '.ph-msg{min-height:20px;font-size:14px;color:var(--acc2);margin:10px 0 0}' +
    '.ph-vis{margin:14px 0 0}.ph-vis img{width:100%;display:block;border-radius:12px;border:1px solid var(--line)}' +
    '.ph-dl{display:grid;place-items:center;min-height:48px;border-radius:12px;background:var(--card2);border:1px solid var(--line);color:var(--txt);font:700 16px var(--font);text-decoration:none;padding:0 18px;margin-top:8px}' +
    '.ph-sel{width:100%;min-width:0;min-height:44px;padding:8px 12px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 16px var(--font);color-scheme:dark}';
  document.head.appendChild(st);
  try { var c0 = JSON.parse(localStorage.getItem(CLE) || 'null'); if (c0) { P.liste = c0.liste; P.prenom = c0.prenom || ''; } } catch (e) {}
  try { P.titre = JSON.parse(localStorage.getItem(CLE_T) || '""') || ''; } catch (e) {}

  /* ---------- Outils ---------- */
  function auj() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dateCourte(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + MOIS[Number(p[1]) - 1] + ' ' + p[0]; }
  function kg(p) { return (Math.round(p * 10) / 10).toFixed(1).replace('.', ','); }
  function semaines(a, b) { return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 6048e5)); }
  function sousTitre(av, ap) {
    var s = semaines(av.date, ap.date), dur = s + (s > 1 ? ' semaines' : ' semaine');
    if (av.poids == null || ap.poids == null) return 'En ' + dur;
    var d = Math.round((ap.poids - av.poids) * 10) / 10, sg = d < 0 ? '- ' : d > 0 ? '+ ' : '';
    return sg + Math.abs(d).toFixed(1).replace('.', ',') + ' kg en ' + dur;
  }
  function groupes() {
    var g = {};
    (P.liste || []).forEach(function (p) {
      var o = g[p.date] || (g[p.date] = { date: p.date, poses: {}, poids: null });
      o.poses[p.pose] = p;
      if (p.poids != null && o.poids == null) o.poids = p.poids;
    });
    return Object.keys(g).sort().map(function (k) { return g[k]; });
  }
  function groupe(date) { return groupes().filter(function (g) { return g.date === date; })[0]; }
  function msg(t) { P.msg = t; var e = R.v && R.v.querySelector('.ph-msg'); if (e) e.textContent = t; }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'photos'; }

  /* ---------- Mémoire locale des images (IndexedDB) ---------- */
  function bd() {
    if (!bd.p) bd.p = new Promise(function (ok, ko) {
      try { var r = indexedDB.open('nk_photos', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; } catch (e) { ko(e); }
    });
    return bd.p;
  }
  function bdLire(k) { return bd().then(function (d) { return new Promise(function (ok) { var q = d.transaction('p').objectStore('p').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function bdEcrire(k, v) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }
  function bdSuppr(k) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }

  var file = Promise.resolve();
  function donnee(id) {
    return bdLire(id).then(function (d) {
      if (d) return d;
      var p = file.then(function () { return R.api({ a: 'photo_donnee', id: id }); }).then(function (r) { bdEcrire(id, r.data); return r.data; });
      file = p.catch(function () {});
      return p;
    });
  }
  function image(src) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('image')); }; i.src = src; }); }
  function miniature(id) {
    return bdLire(id + 't').then(function (m) {
      if (m) return m;
      return donnee(id).then(image).then(function (i) {
        var k = 320 / Math.max(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        var s = c.toDataURL('image/jpeg', 0.75); bdEcrire(id + 't', s); return s;
      });
    });
  }
  function reduire(f) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(f), i = new Image();
      i.onload = function () {
        var k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85));
      };
      i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('format')); };
      i.src = u;
    });
  }

  /* ---------- Visuels (canvas) ---------- */
  function polices() {
    var lg = LOGO ? Promise.resolve() : image(LOGO_SRC).then(function (i) { LOGO = i; }).catch(function () {});
    if (!document.fonts || !document.fonts.load) return lg;
    return Promise.all([
      lg,
      document.fonts.load('italic 800 100px "Barlow Condensed"', 'ÉÔÈéèô0123456789 kgJ'),
      document.fonts.load('italic 500 40px "Barlow Condensed"', 'ÉÔÈéèô0123456789 .jan')
    ]).catch(function () {});
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function couvrir(x, img, a, b, w, h, haut) {
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.drawImage(img, a + (w - dw) / 2, b + (h - dh) * haut, dw, dh);
  }
  // Flou obtenu par réduction puis agrandissement (le filtre canvas n'existe pas partout sur iPhone).
  function flou(img, w, h) {
    var c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w / 16)); c.height = Math.max(8, Math.round(h / 16));
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; couvrir(x, img, 0, 0, c.width, c.height, 0.3); return c;
  }
  function fond(x, W, H, img) {
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H);
    if (img) { x.imageSmoothingQuality = 'high'; x.drawImage(flou(img, W, H), 0, 0, W, H); }
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(12,12,12,.80)'); g.addColorStop(0.5, 'rgba(18,18,18,.66)'); g.addColorStop(1, 'rgba(8,8,8,.88)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function cadre(x, img, a, b, w, h, mode, couleur) {
    x.save(); rr(x, a, b, w, h, 10); x.clip();
    x.fillStyle = '#111'; x.fillRect(a, b, w, h);
    if (mode === 'entier') {
      x.imageSmoothingQuality = 'high'; x.drawImage(flou(img, w, h), a, b, w, h);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a, b, w, h);
      var k = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      x.drawImage(img, a + (w - dw) / 2, b + (h - dh) / 2, dw, dh);
    } else couvrir(x, img, a, b, w, h, 0.25);
    x.restore();
    x.lineWidth = 4; x.strokeStyle = couleur; rr(x, a + 2, b + 2, w - 4, h - 4, 9); x.stroke();
  }
  function texte(x, t, cx, y, taille, poids, couleur, maxL) {
    var s = taille; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT;
    if (maxL) while (x.measureText(t).width > maxL && s > 40) { s -= 4; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT; }
    x.fillStyle = typeof couleur === 'function' ? couleur(s) : couleur; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(t, cx, y);
  }
  // Logotype NEYKRA tracé en vectoriel (E en trois barres, R ouvert, A sans barre).
  function marque(x, cx, cy, L, couleur) {
    var w = L * 0.083, p = L * 0.1834, h = L * 0.075, x0 = cx - L / 2, y0 = cy - h / 2;
    x.save(); x.strokeStyle = couleur; x.lineWidth = Math.max(2, h * 0.17); x.lineCap = 'butt'; x.lineJoin = 'miter';
    function l(pts, a) { x.beginPath(); pts.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](a + q[0] * w, y0 + q[1] * h); }); x.stroke(); }
    l([[0, 1], [0, 0], [1, 1], [1, 0]], x0);
    l([[0, 0], [1, 0]], x0 + p); l([[0, 0.5], [1, 0.5]], x0 + p); l([[0, 1], [1, 1]], x0 + p);
    l([[0, 0], [0.5, 0.55], [1, 0]], x0 + 2 * p); l([[0.5, 0.55], [0.5, 1]], x0 + 2 * p);
    l([[0, 0], [0, 1]], x0 + 3 * p); l([[1, 0], [0, 0.58], [1, 1]], x0 + 3 * p);
    l([[0, 1], [0, 0], [1, 0], [1, 0.5], [0, 0.5]], x0 + 4 * p); l([[0.45, 0.5], [1, 1]], x0 + 4 * p);
    l([[0, 1], [0.5, 0], [1, 1]], x0 + 5 * p);
    x.restore();
  }
  // Logotype seul (source : 404 x 31 px à partir de x = 35), centré en (cx, cy), largeur visible L.
  function logo(x, cx, cy, L) {
    if (!LOGO) return marque(x, cx, cy, L, '#ffffff');
    var k = L / 400, dw = 404 * k, dh = 31 * k;
    x.imageSmoothingQuality = 'high'; x.drawImage(LOGO, 35, 0, 404, 31, cx - dw / 2, cy - dh / 2, dw, dh);
  }
  // o : { fmt, titre, sous, av:{img,date,poids}, ap:{img,date,poids}, cadre }
  function visuel(o) {
    var S = o.fmt === 'story', W = 1080, H = S ? 1920 : 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    fond(x, W, H, o.ap.img);
    var ty = S ? 372 : 203, ts = S ? 150 : 140;
    texte(x, String(o.titre || '').toUpperCase(), W / 2, ty, ts, 800, function (s) { var g = x.createLinearGradient(0, ty - s * 0.72, 0, ty); g.addColorStop(0, '#2b8bff'); g.addColorStop(1, '#0a56d8'); return g; }, 900);
    texte(x, o.sous, W / 2, S ? 448 : 247, S ? 52 : 48, 800, '#ffffff', 960);
    var fw = S ? 482 : 473, fh = S ? 857 : 841, fy = S ? 540 : 283, gap = S ? 36 : 46, ax = Math.round((W - 2 * fw - gap) / 2), bx = ax + fw + gap;
    cadre(x, o.av.img, ax, fy, fw, fh, o.cadre, '#ffffff');
    cadre(x, o.ap.img, bx, fy, fw, fh, o.cadre, '#0770f9');
    var yd = fy + fh + 40, yp = fy + fh + 82;
    texte(x, dateCourte(o.av.date).toUpperCase(), ax + fw / 2, yd, 40, 500, '#ffffff');
    texte(x, dateCourte(o.ap.date).toUpperCase(), bx + fw / 2, yd, 40, 500, '#ffffff');
    if (o.av.poids != null) texte(x, kg(o.av.poids) + ' kg', ax + fw / 2, yp, 40, 800, '#ffffff');
    if (o.ap.poids != null) texte(x, kg(o.ap.poids) + ' kg', bx + fw / 2, yp, 40, 800, '#0770f9');
    logo(x, W / 2, S ? 1585 : 1312, 272);
    return c;
  }
  function pageFin() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1080, 1350);
    if (LOGO) x.drawImage(LOGO, 306, 633);
    else { marque(x, 540, 628, 567, '#ffffff'); texte(x, 'La précision au service de ta transformation.', 540, 716, 32, 500, '#d8d8d8', 900); }
    return c;
  }
  window.visuelsPhotos = { visuel: visuel, pageFin: pageFin, polices: polices };
  function blob(c) { return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); }); }

  /* ---------- Actions ---------- */
  function rafraichir() {
    return R.api({ a: 'photo_liste' }).then(function (r) {
      P.liste = r.photos || []; P.prenom = r.prenom || P.prenom;
      try { localStorage.setItem(CLE, JSON.stringify({ liste: P.liste, prenom: P.prenom })); } catch (e) {}
      if (actif()) dessiner();
    });
  }
  function envoyer(f) {
    var pose = P.f.pose, date = P.f.date, ps = String(P.f.poids || '').replace(',', '.').trim(), poids = ps === '' ? '' : Number(ps);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return msg('Choisis une date.');
    if (poids !== '' && !(poids >= 25 && poids <= 400)) return msg('Poids : entre 25 et 400 kg.');
    P.occupe = true; msg('Envoi de la photo…');
    reduire(f).then(function (d) { return R.api({ a: 'photo_ajout', pose: pose, date: date, poids: poids, data: d }); })
      .then(function () {
        var i = POSES.map(function (p) { return p[0]; }).indexOf(pose);
        P.f.pose = POSES[(i + 1) % POSES.length][0]; P.msg = 'Photo enregistrée ✓ — passe à la pose suivante.';
        return rafraichir();
      })
      .catch(function (e) { P.msg = 'Envoi impossible' + (e && e.err ? ' (' + e.err + ')' : '') + '. Réessaie.'; })
      .then(function () { P.occupe = false; if (actif()) dessiner(); });
  }
  function supprimer(id) {
    if (!window.confirm('Supprimer cette photo ?')) return;
    msg('Suppression…');
    R.api({ a: 'photo_suppr', id: id }).then(function () { bdSuppr(id); bdSuppr(id + 't'); P.msg = ''; return rafraichir(); })
      .catch(function () { msg('Suppression impossible.'); });
  }
  function generer() {
    var ga = groupe(P.a), gb = groupe(P.b);
    if (!ga || !gb || ga.date === gb.date) return msg('Choisis deux dates différentes.');
    if (ga.date > gb.date) { var t = ga; ga = gb; gb = t; }
    var poses = POSES.filter(function (p) { return ga.poses[p[0]] && gb.poses[p[0]]; });
    if (!poses.length) return msg('Aucune pose en commun entre ces deux dates.');
    var titre = (P.titre || P.prenom || '').trim();
    if (!titre) return msg('Indique le titre (prénom).');
    try { localStorage.setItem(CLE_T, JSON.stringify(P.titre)); } catch (e) {}
    P.occupe = true; P.vis.forEach(function (o) { URL.revokeObjectURL(o.url); }); P.vis = []; msg('Création des visuels…');
    polices().then(function () {
      return Promise.all(poses.map(function (p) {
        return Promise.all([donnee(ga.poses[p[0]].id), donnee(gb.poses[p[0]].id)]).then(function (d) { return Promise.all([image(d[0]), image(d[1])]); })
          .then(function (im) { return { nom: p[1], c: visuel({ fmt: P.fmt, titre: titre, sous: sousTitre(ga, gb), av: { img: im[0], date: ga.date, poids: ga.poids }, ap: { img: im[1], date: gb.date, poids: gb.poids }, cadre: P.cadre }) }; });
      }));
    }).then(function (liste) {
      if (P.fmt === 'carrousel') liste.push({ nom: 'Page finale', c: pageFin() });
      return Promise.all(liste.map(function (o, i) {
        return blob(o.c).then(function (b) {
          var nom = 'neykra-' + P.fmt + '-' + (i + 1) + '.jpg';
          return { nom: o.nom, fichier: new File([b], nom, { type: 'image/jpeg' }), url: URL.createObjectURL(b), dl: nom };
        });
      }));
    }).then(function (vis) { P.vis = vis; P.msg = vis.length + ' visuel' + (vis.length > 1 ? 's' : '') + ' prêt' + (vis.length > 1 ? 's' : '') + '.'; })
      .catch(function (e) { P.msg = 'Création impossible' + (e && e.err ? ' (' + e.err + ')' : '') + '. Vérifie la connexion.'; })
      .then(function () { P.occupe = false; if (actif()) dessiner(); });
  }
  function partager() {
    var fs = P.vis.map(function (o) { return o.fichier; });
    if (navigator.canShare && navigator.canShare({ files: fs })) {
      navigator.share({ files: fs, title: 'NEYKRA' }).catch(function (e) { if (!e || e.name !== 'AbortError') msg('Partage impossible : utilise « Enregistrer » sous chaque image.'); });
    } else msg('Partage indisponible ici : utilise « Enregistrer » sous chaque image.');
  }
  function miniatures() {
    var imgs = R.v.querySelectorAll('img[data-id]');
    var charge = function (img) { miniature(img.dataset.id).then(function (s) { img.src = s; }).catch(function () {}); };
    if (!('IntersectionObserver' in window)) { imgs.forEach(charge); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); charge(e.target); } }); }, { rootMargin: '200px' });
    imgs.forEach(function (i) { io.observe(i); });
  }

  /* ---------- Affichage ---------- */
  function dessiner() {
    var v = R.v, esc = R.esc, G = groupes(), d = G.slice().reverse();
    if (!P.f) P.f = { pose: 'face', date: auj(), poids: '' };
    if (G.length >= 2) {
      if (!groupe(P.a)) P.a = G[0].date;
      if (!groupe(P.b)) P.b = G[G.length - 1].date;
    }
    var h = '<h1>Photos</h1><p class="notes">Quatre poses : face, dos, profil et profil bras tendu. Même lieu, même lumière, même distance à chaque fois, pour que la comparaison reste honnête.</p>';
    h += '<div class="card"><h2>Ajouter une photo</h2>' +
      '<label class="log-choix"><span>Pose</span><select id="ph-pose">' + POSES.map(function (p) { return '<option value="' + p[0] + '"' + (P.f.pose === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="row"><label class="f grow"><span>Date</span><input type="date" id="ph-date" value="' + esc(P.f.date) + '"></label>' +
      '<label class="f grow"><span>Poids (kg)</span><input id="ph-poids" inputmode="decimal" placeholder="ex. 72,8" value="' + esc(P.f.poids) + '"></label></div>' +
      '<button class="p" id="ph-ajout" style="width:100%;margin-top:12px"' + (P.occupe ? ' disabled' : '') + '>Choisir ou prendre une photo</button>' +
      '<input type="file" id="ph-fichier" accept="image/*" hidden><div class="ph-msg">' + esc(P.msg) + '</div></div>';
    h += '<div class="card"><h2>Mes photos</h2>';
    if (!d.length) h += '<p class="notes">Aucune photo pour l’instant.</p>';
    d.forEach(function (g) {
      h += '<div class="ph-g"><div class="ph-gt"><b>' + esc(dateCourte(g.date)) + '</b><span>' + (g.poids != null ? esc(kg(g.poids)) + ' kg' : '') + '</span></div><div class="ph-grid">';
      POSES.forEach(function (p) {
        var ph = g.poses[p[0]];
        h += '<figure>' + (ph ? '<img class="ph-th" data-id="' + esc(ph.id) + '" alt="' + esc(p[1]) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><button class="ph-x" data-x="' + esc(ph.id) + '" aria-label="Supprimer">×</button>' : '<div class="ph-vide">—</div>') + '<figcaption>' + esc(p[1]) + '</figcaption></figure>';
      });
      h += '</div></div>';
    });
    h += '</div>';
    if (G.length >= 2) {
      var opt = function (sel) { return G.map(function (g) { return '<option value="' + g.date + '"' + (sel === g.date ? ' selected' : '') + '>' + esc(dateCourte(g.date)) + (g.poids != null ? ' · ' + esc(kg(g.poids)) + ' kg' : '') + '</option>'; }).join(''); };
      h += '<div class="card"><h2>Comparer et partager</h2>' +
        '<label class="log-choix"><span>Avant</span><select id="ph-a">' + opt(P.a) + '</select></label>' +
        '<label class="log-choix"><span>Après</span><select id="ph-b">' + opt(P.b) + '</select></label>' +
        '<label class="f" style="margin-bottom:10px"><span>Titre (prénom)</span><input id="ph-titre" value="' + esc(P.titre || P.prenom) + '"></label>' +
        '<label class="log-choix"><span>Format</span><select id="ph-fmt"><option value="carrousel"' + (P.fmt === 'carrousel' ? ' selected' : '') + '>Carrousel Instagram (4:5)</option><option value="story"' + (P.fmt === 'story' ? ' selected' : '') + '>Story (9:16)</option></select></label>' +
        '<label class="log-choix"><span>Cadrage des photos</span><select id="ph-cadre"><option value="remplir"' + (P.cadre === 'remplir' ? ' selected' : '') + '>Remplir le cadre (recadre les côtés)</option><option value="entier"' + (P.cadre === 'entier' ? ' selected' : '') + '>Photo entière (bords floutés)</option></select></label>' +
        '<button class="p" id="ph-go" style="width:100%"' + (P.occupe ? ' disabled' : '') + '>Créer les visuels</button>';
      if (P.vis.length) {
        h += P.vis.map(function (o) { return '<div class="ph-vis"><img src="' + o.url + '" alt="' + esc(o.nom) + '"><a class="ph-dl" href="' + o.url + '" download="' + esc(o.dl) + '">Enregistrer · ' + esc(o.nom) + '</a></div>'; }).join('');
        h += '<button class="p" id="ph-share" style="width:100%;margin-top:14px">Partager tout</button>';
      }
      h += '</div>';
    } else if (G.length === 1) h += '<p class="notes">Ajoute des photos à une seconde date pour les comparer.</p>';
    v.innerHTML = h;
    var $ = function (s) { return v.querySelector(s); };
    $('#ph-pose').onchange = function () { P.f.pose = this.value; };
    $('#ph-date').oninput = function () { P.f.date = this.value; };
    $('#ph-poids').oninput = function () { P.f.poids = this.value; };
    $('#ph-ajout').onclick = function () { $('#ph-fichier').click(); };
    $('#ph-fichier').onchange = function () { var f = this.files && this.files[0]; this.value = ''; if (f) envoyer(f); };
    v.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { supprimer(b.dataset.x); }; });
    if ($('#ph-a')) {
      $('#ph-a').onchange = function () { P.a = this.value; };
      $('#ph-b').onchange = function () { P.b = this.value; };
      $('#ph-titre').oninput = function () { P.titre = this.value; };
      $('#ph-fmt').onchange = function () { P.fmt = this.value; };
      $('#ph-cadre').onchange = function () { P.cadre = this.value; };
      $('#ph-go').onclick = generer;
      if ($('#ph-share')) $('#ph-share').onclick = partager;
    }
    miniatures();
  }

  window.rendrePhotos = function (v, api, esc) {
    R.v = v; R.api = api; R.esc = esc;
    dessiner();
    rafraichir().catch(function () { if (!P.liste) msg('Photos indisponibles hors ligne.'); });
  };
})();
