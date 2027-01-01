(()=>{
 const values=location.hash.match(/^#(?:pack|sample)=(\d+),([0-9.]+),([0-9.]+),([0-9.]+),(\d+),(\d+),(\d+)$/)
 if(!values)return
 const names=["맞뚜껑 단상자", "십자조립 단상자", "삼면접착 단상자", "Y형 상하 박스", "Y형 이중고 박스", "Y형 슬리브 박스", "G형 조립 박스", "하우스 끈손잡이 박스", "오픈 창문형 단상자", "행잉탭 박스", "도넛 · 베이커리 박스", "슬라이드 상자", "골판지 G형 박스", "골판지 손잡이 박스", "골판지 분리형 박스", "쇼핑백형 골판지 박스", "택배박스", "골판지 합지박스", "선물박스 · 플라스틱 손잡이", "선물박스 · 종이 손잡이", "표지 싸바리 박스", "2단 싸바리 박스", "3단 싸바리 박스", "서랍형 싸바리", "자석 싸바리", "종이 쇼핑백"]
 const [papers,inks,finishes]=[["AB · 로얄아이보리","IV · 아이보리","CCP","SC 마닐라","뉴에코크라프트","뉴에코블랙","얼스팩","E골","B골","E골 합지","B골 합지"],["무인쇄","보라 별색","CMYK 4도","백색 인쇄"],["가공 없음","금박","은박","형압 · 양각","형압 · 음각","부분 UV","무광 코팅","유광 코팅"]]
 const [i,w,d,h,p,a,b]=values.slice(1).map(Number)
 if(!names[i]||!papers[p]||!inks[a]||!finishes[b]||![w,d,h].every(x=>x>=1&&x<=9999&&Number.isInteger(x*10)))return
 const summary=[names[i],'가로 '+w+' × 세로 '+d+' × 높이 '+h+' mm','종이 · '+papers[p],'인쇄 · '+inks[a],'후가공 · '+finishes[b]].join('\n')
 window.packSummary=summary
 const box=document.querySelector('#quoteSpec'),field=document.querySelector('#description')
 box.querySelector('div').textContent=summary;box.hidden=false
 const prefix='[패키지 견적 사양]\n'+summary+'\n[요청 사항]\n'
 window.applyPackageSpec=()=>{
  const note=field.value.replace(/^\[패키지 견적 사양\]\n(?:[^\n]*\n){5}\[요청 사항\]\n?/,'')
  field.value=prefix+note
  const limit=()=>field.setCustomValidity(field.value.length>field.maxLength?'프로젝트 설명을 5,000자 이내로 줄여 주세요.':'')
  limit();field.addEventListener('input',limit)
  const choice=location.hash.startsWith('#sample=')?'샘플제작':'인쇄·양산'
  document.querySelector('[name=projectType][value="'+choice+'"]').checked=true
 }
 window.applyPackageSpec()
})()
