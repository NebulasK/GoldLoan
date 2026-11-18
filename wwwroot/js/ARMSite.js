//ARM Button Operation
function ARMSite() {
    let consoleBox = $("#txtConsole");
    consoleBox.empty();
    consoleBox.html("> Waiting for command...");

    if (SensorOprationReq) {
        consoleBox.append('<div class="console-error">> ARM Request Already Running...</div>');
        consoleBox.scrollTop(consoleBox[0].scrollHeight);
        return;
    }

    if ($("#lblPanelID").text() == "") {
        consoleBox.append('<div class="console-error">> Panel ID Is Not Available.</div>');
        return;
    }
    SensorOprationReq = true;

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "ARM",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        }, success: function (response) {
            SensorOprationReq = false;
            if (response.success) {
                consoleBox.append('<div class="console-success">> ' + response.message + '</div>');
            } else {
                consoleBox.append('<div class="console-error">> ' + response.message + '</div>');
            }
            consoleBox.scrollTop(consoleBox[0].scrollHeight);
            ARMDISARMStatusSite();
        }, error: function () {
            SensorOprationReq = false;
            consoleBox.append('<div class="console-error">> ARM Request Error.</div>');
        }
    });
}