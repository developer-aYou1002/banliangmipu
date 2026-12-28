// 绵绵。耳朵、双蹄、卷毛、裙摆取自「河畔四邻」。布样随两只蹄子运动，衣袖和带穗有各自的延迟。
;(()=>{
 'use strict'
 const svg='http://www.w3.org/2000/svg'
 const shapes={
  sheepHead:'M439 369Q439 343 450 336C431 299 457 267 479 263C470 221 515 191 545 196C555 166 599 152 622 165Q662 134 703 174Q720 165 735 175L739 161C719 149 734 119 755 129C779 139 765 170 748 164L744 174Q763 167 770 197L786 181C780 157 804 145 819 162C832 179 816 199 795 194L785 203Q804 218 791 244Q835 256 829 300C904 305 873 388 798 371L812 372Q817 393 798 405Q790 435 745 458Q694 472 623 489Q566 507 530 487Q499 488 487 457L447 400Q439 389 439 369Z',
  leftEar:'M449 398L483 363Q497 385 533 366Q552 439 484 459C435 466 412 437 449 398Z',
  rightEar:'M768 295Q883 292 869 343Q854 383 793 368L770 322Z',
  sheepHem:'M469 647Q656 739 822 633Q863 661 818 691Q807 723 765 720Q743 750 701 731Q666 753 632 737Q613 752 580 731Q550 745 531 720Q500 721 491 702Q465 697 459 680Q450 661 469 647Z',
  woolFeet:'M536 708Q553 777 586 770Q620 771 635 726L665 730Q678 775 712 770Q744 777 761 711Z',
  cotton:'M476 626Q501 579 530 556Q562 589 598 590Q647 596 666 579Q731 620 793 572Q817 592 833 640Q815 683 697 700Q529 716 466 649Z',
  yarn:'M634 497Q646 436 709 436Q760 438 779 488Q764 488 750 522Q747 545 757 557Q714 613 666 580Q716 502 634 497Z',
  sleeveL:'M533 527Q540 469 601 474Q627 478 643 501L642 578Q588 603 552 571Q531 552 533 527Z',
  pawL:'M601 545Q605 490 659 494Q702 509 677 554Q660 583 613 581Q601 571 601 545Z',
  pawR:'M751 528Q756 487 786 489Q814 489 823 529Q822 563 797 572Q756 578 751 528Z',
  sideBow:'M535 526Q504 489 481 497Q467 502 472 535Q452 580 478 576Q432 599 448 610Q465 645 488 607L548 572Z'
 }
 const piece=k=>'<g clip-path="url(#sw_'+k+')"><use href="#swMianOriginal"/></g>'
 const stops=(id,values,h=false)=>'<linearGradient id="sw_'+id+'" x2="'+(h?1:0)+'" y2="'+(h?0:1)+'">'+values.map((v,i)=>'<stop stop-color="'+v[0]+'" stop-opacity="'+(v[1]??1)+'" offset="'+(i/(values.length-1))+'"/>').join('')+'</linearGradient>'
 function init(){
  if(document.getElementById('swMianOriginal'))return
  const atlas=document.createElementNS(svg,'svg')
  atlas.setAttribute('style','position:absolute;top:0;left:0;width:0;height:0;overflow:hidden')
  atlas.setAttribute('aria-hidden','true')
  const swatches=Object.entries(shapes).map(([key,d])=>'<clipPath id="sw_'+key+'"><path d="'+d+'"/></clipPath>').join('')
  atlas.innerHTML='<defs><image id="swMianOriginal" href="'+ART.riverFriends+'" width="1774" height="879"/>'+swatches+
   stops('red',[['#a62720'],['#ef5436'],['#f35c38'],['#b13728'],['#fa6c49'],['#bd2c1c']],true)+
   stops('gold',[['#d27a20'],['#ffdb70'],['#fff0ac'],['#f29724'],['#ffe178']],true)+
   stops('turquoise',[['#457588'],['#81d2e4'],['#2b98a4'],['#186379']])+
   stops('silk',[['#ef6442'],['#f6984c'],['#f7a445'],['#e45831']])+
   stops('rose',[['#ffc28f',.95],['#ef856b',.72],['#e3523b',.94]])+
   stops('weave',[['#883547',.36],['#fff6cb',.19],['#430820',.19],['#fffae0',.32],['#9c2443',.12],['#fff4c9',.22]],true)+
   '<pattern id="sw_check" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#fee1c8"/><path d="M0 6H22M6 0V22" stroke="#e85747" stroke-opacity=".45" stroke-width="11"/></pattern>'+
   '<pattern id="sw_thread"  width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path stroke="#fff3d0" stroke-width="1.2" d="M0 5H9 M4 0V9"/></pattern>'+
   '<g id="sw_cloud" stroke="#ffd77d" stroke-width="5" fill="none" stroke-linecap="round"><path d="M8 22C-6 20 4 -4 19 5C21 -6 43 -12 45 6C70 -1 68 22 49 23H19Q7 16 18 11Q26 8 25 16M51 15Q44 16 44 11"/></g>'+
   '<g id="sw_trim">'+[0,1,2,3,4].map(i=>'<ellipse transform="rotate('+72*i+')" cy="-13" rx="7" ry="10" fill="#ffdd86" stroke="#9a470e" stroke-width="2"/>').join('')+'<circle r="6" fill="#ed6731"/></g></defs>'
  document.body.append(atlas)
 }
 // 织霞的披帛、云纹裙与流苏彼此独立，裙下留出羊毛边。
 const base='<path d="M553 454L741 445Q788 448 793 549L816 604Q653 676 503 605L532 547Z" fill="url(#sw_check)" stroke="#792f1a" stroke-width="6"/>'
 const wool='<circle cx="706" cy="518" r="73" fill="#ab2820" stroke="#802e18" stroke-width="6"/><path d="M640 504Q696 511 711 576M634 518Q667 514 704 581M639 532Q659 527 688 583M746 484Q758 530 709 552M757 494Q774 533 731 566" fill="none" stroke="#e95339" stroke-width="8" stroke-linecap="round"/>'
 const robe='<g stroke="#7c3017" stroke-width="6" stroke-linejoin="round">'+
  '<path fill="url(#sw_red)" d="M505 566L550 499L711 461L768 490Q809 599 846 642Q836 677 764 681Q733 710 671 701Q568 723 536 683Q460 685 457 646Z"/>'+
  '<path fill="#942415" opacity=".44" stroke="none" d="M567 538L508 655L540 660ZM621 568L585 683L621 679ZM685 546L670 694L696 677ZM737 547L779 677L806 650Z"/>'+
  '<path d="M464 635Q527 653 544 667Q607 696 669 678Q710 698 772 659Q822 655 839 632L846 642Q834 674 778 675Q741 704 668 697Q583 717 539 679Q482 677 457 646Z" fill="url(#sw_gold)" stroke-width="4"/>'+
  '<g transform="rotate(8 532 619)"><use href="#sw_cloud" x="501" y="611"/></g><g transform="rotate(-16 776 611)"><use href="#sw_cloud" x="754" y="610"/></g>'+
  '<path fill="url(#sw_thread)" stroke="none" d="M575 522L714 488L835 640Q665 732 468 645Z" opacity=".22"/>'+
  '<path fill="url(#sw_gold)" d="M531 578Q663 617 765 558L770 579Q641 636 522 594Z" stroke-width="4"/>'+
  '<g class="swPendant"><path d="M612 597L619 630M647 600L662 627"/><path d="M606 626Q598 646 598 661Q615 674 639 663L627 628Z" fill="url(#sw_gold)" stroke-width="4"/><path d="M655 623L649 666Q676 673 693 655L670 618Z" fill="#e55336" stroke-width="4"/><path d="M614 628L609 664M618 632L620 664M662 626L669 665M666 625L681 661" stroke="#fff0a0" stroke-width="3"/><circle cx="618" cy="623" r="10" fill="#ffbb3d"/><circle cx="662" cy="620" r="10" fill="#ffc353"/></g>'+
  '<g transform="translate(630 595) rotate(-4)"><use x="-33" href="#sw_trim"/><use x="33" href="#sw_trim"/><rect x="-26" y="-15" rx="8" width="52" height="30" fill="url(#sw_turquoise)" stroke-width="4"/><path d="M-15 -14V14 M-7 -14V14 M1 -14V14 M9 -14V14 M17 -14V14" stroke="#abe8ed" stroke-width="2"/></g></g>'
 const cuff='<circle cx="778" cy="525" r="33" stroke="#823516" fill="#ffecd1" stroke-width="6"/>'
 const collar='<g fill="#ffefd0" stroke="#ce864a" stroke-width="4">'+
  [[531,518,27],[562,504,29],[597,493,29],[628,489,22],[781,470,23],[802,495,21]].map(([x,y,r])=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'"/><path d="M-9 13Q-23-7-4-13Q14-16 12 3Q2 13-2 4Q-5-1 1-2" fill="none" stroke="#efbc8b"/></g>').join('')+'</g>'
 const longL='<g stroke-linejoin="round" stroke="#924321"><path d="M621 505Q546 514 499 592Q526 647 588 619Q625 600 636 531Z" fill="url(#sw_silk)" stroke-width="6"/><path d="M608 520Q554 575 557 614Q633 594 631 527Z" fill="#b72c20" stroke-width="5"/><path d="M615 506Q551 561 553 609M514 605Q542 627 569 616" fill="none" stroke="#ffdf84" stroke-width="8"/><use href="#sw_trim" transform="translate(536 576) scale(.68)"/></g>'
 const longR='<g stroke-linejoin="round" stroke="#8e3b17"><path d="M749 514Q752 592 820 592Q840 571 812 524Z" stroke-width="6" fill="url(#sw_silk)"/><path d="M750 525Q764 572 807 585" fill="none" stroke="#ffe19d" stroke-width="6"/></g>'
 const streamers='<g fill="url(#sw_rose)" stroke="#ffdaa2" stroke-width="5" stroke-linejoin="round"><path class="swRibL" d="M603 530C499 597 417 535 431 621C450 693 386 679 417 751Q377 732 400 667C427 623 355 590 437 556Q551 528 603 511Z"/><path class="swRibR" d="M799 515C880 515 842 574 872 620Q884 638 880 680Q893 628 861 611C824 569 863 565 792 539Z"/></g>'
 // 以蹄子夹布处为两端，布料落后手腕半拍。每一帧共用控制点，底边受重力和左右抖动影响。
 const timing=[0,.17,.23,.3,.36,.42,.48,.59,.68,.74,.84,1]
 const poses=[
  [0,0,0,0,3,35],[0,0,0,0,3,35],[-12,-31,11,-21,8,44],[-25,-55,28,-44,16,66],
  [-27,-23,35,-31,-9,26],[-30,-45,33,-38,4,83],[-27,-24,35,-33,10,43],
  [-25,-23,34,-34,4,74],[-10,-10,14,-7,5,52],[0,3,0,5,-4,31],[0,0,0,0,5,39],[0,0,0,0,3,35]
 ]
 function movement(attr,v,moving=false){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return ''
  return '<'+(moving?'animateTransform type="translate"':'animate')+' attributeName="'+attr+'" values="'+v.join(';')+'" keyTimes="'+timing.join(';')+'" dur="4.35s" repeatCount="indefinite"/>'
 }
 const hold=(right,stuff)=>'<g>'+movement('transform',poses.map(p=>right?p[2]+' '+p[3]:p[0]+' '+p[1]),true)+stuff+'</g>'
 function cloth(color){
  const sheet=(a,b,c,d,h,k)=>{
   const x=649+a,y=535+b,u=781+c,v=532+d
   return 'M'+x+' '+y+'Q'+(707+h)+' '+(y+17)+' '+u+' '+v+'L'+(u-h)+' '+(v+k)+'Q'+(720-h)+' '+(y+k+17)+' '+(x-h)+' '+(y+k)+'Z'
  }
  const form=poses.map(p=>sheet(...p))
  const edge=poses.map(([a,b,c,d,h,k])=>'M'+(649+a-h)+' '+(526+b+k)+'Q'+(720-h)+' '+(543+b+k)+' '+(781+c-h)+' '+(523+d+k))
  const ribbon=(attrs,v=form)=>'<path '+attrs+' d="'+v[0]+'">'+movement('d',v)+'</path>'
  return ribbon('stroke="#712f24" stroke-width="6" fill="'+color+'"')+ribbon('fill="url(#sw_weave)"')+
   ribbon('fill="url(#sw_thread)" opacity=".32"')+ribbon('fill="none" stroke="#ffe690" stroke-width="5" stroke-dasharray="9 4"',edge)
 }
 window.sheepArt=(dress=false,color='#cd718b')=>{
  init()
  const dye=/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)?color:'#cd718b'
  return '<svg class="swSheep" xmlns="'+svg+'" viewBox="370 105 530 685" role="img" aria-label="'+(dress?'绵绵 · 织霞':'小羊绵绵')+'">'+
    piece('woolFeet')+piece('sheepHem')+piece('sideBow')+
    '<path d="M552 460Q649 419 752 453Q784 466 791 526L796 607H529Z" fill="#ffdfba"/>'+
    (dress?robe:base+piece('cotton'))+
    '<g class="swLook">'+piece('sheepHead')+'<g class="swEar">'+piece('leftEar')+'</g>'+piece('rightEar')+'</g>'+
    (dress?collar:'')+wool+piece('yarn')+(dress?streamers:'')+
    hold(false,dress?longL:piece('sleeveL'))+hold(true,dress?longR:cuff)+cloth(dye)+
    hold(false,piece('pawL'))+hold(true,piece('pawR'))+'</svg>'
 }
})()
