(() => {
  // strength: mg in `volume` mL (the listed strengths are per 5 mL; a custom strength can be any mg in any mL).
  function convert(amount, strength, direction, volume = 5) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) throw new Error('Enter a finite amount of zero or greater.');
    if (typeof strength !== 'number' || !Number.isFinite(strength) || strength <= 0) throw new Error('Enter the strength in mg (more than 0).');
    if (typeof volume !== 'number' || !Number.isFinite(volume) || volume <= 0) throw new Error('Enter the volume in mL (more than 0).');
    if (!['mg-to-ml','ml-to-mg'].includes(direction)) throw new Error('Choose a conversion direction.');
    const concentration=strength/volume;
    const result=direction==='mg-to-ml'?amount/concentration:amount*concentration;
    if (!Number.isFinite(result) || (amount>0 && result===0)) throw new Error('This amount is outside the calculator’s numeric range.');
    return result;
  }
  if(typeof module!=='undefined')module.exports={convert};
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id);
  function init(){
    if(!$('suspension-tool'))return;
    const format=n=>Number(n.toPrecision(12)).toLocaleString('en-CA',{maximumSignificantDigits:12});
    function render(submitted=false){
      const direction=$('direction').value, toVolume=direction==='mg-to-ml', unit=toVolume?'mL':'mg';
      $('amount-label').textContent=`Amount in ${toVolume?'mg':'mL'}`;
      $('amount').placeholder=toVolume?'e.g. 250':'e.g. 5';
      $('result-label').textContent=toVolume?'Volume':'Amount of medication';
      $('conversion-error').textContent='';$('amount').removeAttribute('aria-invalid');
      const custom=$('strength').value==='custom';
      $('custom-strength').hidden=!custom;
      const cmg=Number($('custom-mg').value), cml=Number($('custom-ml').value);
      $('custom-concentration').textContent=custom&&$('custom-mg').value.trim()&&$('custom-ml').value.trim()&&cmg>0&&cml>0?`= ${format(cmg/cml)} mg/mL`:'';
      $('conversion-result').textContent=`— ${unit}`;
      $('conversion-formula').textContent='Enter an amount to see the conversion.';
      try{
        if($('amount').validity.badInput)throw new Error('Enter a valid number.');
        if($('amount').value.trim()===''){if(submitted)throw new Error('Enter an amount to convert.');return;}
        const custom=$('strength').value==='custom';
        let strength=250, volume=5;
        if(custom){
          const mgText=$('custom-mg').value.trim(), mlText=$('custom-ml').value.trim();
          if($('custom-mg').validity.badInput||$('custom-ml').validity.badInput)throw new Error('Enter valid numbers for the custom strength.');
          if(mgText===''||mlText===''){if(submitted)throw new Error('Enter the custom strength: how many mg in how many mL.');return;}
          strength=Number(mgText); volume=Number(mlText);
        } else strength=Number($('strength').value);
        const amount=Number($('amount').value);
        const result=convert(amount,strength,direction,volume), rounded=Number(result.toPrecision(12))!==result;
        const concentration=format(strength/volume);
        const per=custom?` (${format(strength)} mg ÷ ${format(volume)} mL = ${concentration} mg/mL)`:'';
        $('conversion-result').textContent=`${rounded?'≈ ':''}${format(result)} ${unit}`;
        $('conversion-formula').textContent=(toVolume?`${format(amount)} mg ÷ ${concentration} mg/mL = ${format(result)} mL`:`${format(amount)} mL × ${concentration} mg/mL = ${format(result)} mg`)+per;
        if(rounded)$('conversion-formula').textContent+=' (display rounded)';
      }catch(error){$('conversion-error').textContent=error.message;$('amount').setAttribute('aria-invalid','true');$('conversion-formula').textContent='Check the entered amount.';}
    }
    $('conversion-form').addEventListener('submit',event=>{event.preventDefault();render(true);});
    $('amount').addEventListener('input',()=>render());
    $('strength').addEventListener('change',()=>{render();if($('strength').value==='custom')$('custom-mg').focus();});
    $('custom-mg').addEventListener('input',()=>render());
    $('custom-ml').addEventListener('input',()=>render());
    $('direction').addEventListener('change',()=>{$('amount').value='';render();$('amount').focus();});
    $('conversion-form').addEventListener('reset',()=>setTimeout(()=>render(),0));
    render();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
