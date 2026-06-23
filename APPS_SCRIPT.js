// ============================================================
//  Pet Sister — Potinhas Bauru
//  Cole TODO este código no Google Apps Script
//  script.google.com → Novo projeto → Apagar tudo → Colar
// ============================================================

function doGet(e) {
  try {
    const dateStr = e.parameter.date;
    if (!dateStr) return json({ bookedTimes: [] });

    const parts   = dateStr.split('-').map(Number);
    const start   = new Date(parts[0], parts[1] - 1, parts[2], 0,  0,  0);
    const end     = new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59);

    const calendar = CalendarApp.getDefaultCalendar();
    const events   = calendar.getEvents(start, end);

    const bookedTimes = events.map(function(ev) {
      var h = ev.getStartTime().getHours();
      var m = ev.getStartTime().getMinutes();
      return pad(h) + ':' + pad(m);
    });

    return json({ bookedTimes: bookedTimes });

  } catch (err) {
    return json({ bookedTimes: [], error: err.toString() });
  }
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    var dateParts = data.date.split('-').map(Number);
    var timeParts = data.time.split(':').map(Number);

    var start = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]);
    var end   = new Date(start.getTime() + (data.duration || 60) * 60 * 1000);

    var variant = data.variantLabel ? ' (' + data.variantLabel + ')' : '';
    var title   = '🐾 ' + data.packageName + variant + ' — ' + data.petName;

    var desc = [
      '👤 Tutor: '     + data.ownerName,
      '📞 Telefone: '  + data.phone,
      data.email       ? '📧 E-mail: '   + data.email                     : '',
      '🐶 Pet: '       + data.petName + (data.petBreed ? ' (' + data.petBreed + ')' : ''),
      data.variantLabel? '📏 Porte: '    + data.variantLabel               : '',
      '💰 Valor: R$ '  + data.price,
      data.observations? '📝 Obs: '      + data.observations               : '',
    ].filter(Boolean).join('\n');

    CalendarApp.getDefaultCalendar().createEvent(title, start, end, { description: desc });

    return json({ success: true });

  } catch (err) {
    return json({ success: false, error: err.toString() });
  }
}

function pad(n) { return String(n).padStart(2, '0'); }
function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
