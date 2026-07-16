let table;
let ClientName;
  $(document).ready(function ()
   {

      function formatDate(date)
      {
         var day = ("0" + date.getDate()).slice(-2);
         var month = ("0" + (date.getMonth() + 1)).slice(-2);
         var year = date.getFullYear();
         return year + "-" + month + "-" + day;
       }

           var today = new Date();
           var firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
           var savedClient = sessionStorage.getItem("selectedClient");

            if (savedClient) {
                $("#clientDropdown").val(savedClient);
            }

            // Set From Date to the 1st of the current month
            $("#fromDate").val(formatDate(firstDayOfMonth));

            // Set To Date to today
            $("#toDate").val(formatDate(today));

      table = $('#DVRHealthReportTable').DataTable({
                pageLength: 10,
                lengthChange: true,
                lengthMenu: [10, 25, 50, 100],
                searching: true,
                paging: true,
                ordering: true,
                language: {
                    search: ""
                },
                initComplete: function () {
                    $('.dataTables_filter input')
                        .attr('placeholder', 'Search...');
                }
         });

      LoadDVRHealthReport();
  });

$("#clientDropdown").change(function ()
{
    sessionStorage.setItem("selectedClient", $(this).val());
});

$("#showBtn").click(function () {

    var fromDateValue = $("#fromDate").val();
    var toDateValue = $("#toDate").val();

    if (fromDateValue === "" || toDateValue === "") {
        alert("Please select both From Date and To Date.");
        return false;
    }

    var fromDate = new Date(fromDateValue);
    var toDate = new Date(toDateValue);

    if (fromDate > toDate) {
        alert("From Date should be less than or equal to To Date.");
        $("#fromDate").focus();
        return false;
    }

    LoadDVRHealthReport();
});

function LoadDVRHealthReport() {

    $.ajax({
        url: '/DVRHealthReport/GetLoadDVRHealthReportData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            clientSite: $("#clientDropdown").val(),
            startDate: $("#fromDate").val(),
            endDate: $("#toDate").val()
        },
        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search('').draw();
        },
        success: function (response) {

            if (response.error) {
                alert(response.error);
                table.clear().draw();
                return;
            }

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            var rows = [];

            $.each(response, function (index, item) {

                var pdfName = item.PDFName || item.pdfName;

                rows.push([
                    pdfName,
                    '<a href="#" onclick="downloadFile(\'/DVRHealthReport/Download?fileName=' +  encodeURIComponent(pdfName) +  '\', \'' + pdfName + '\')">Download</a>' ]);
            });

            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },
        error: function (xhr) {
            alert("Error loading PDF data");
            console.log(xhr);
        },
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}
function downloadFile(urlToSend, PDFName) {

    var req = new XMLHttpRequest();
    req.open("GET", urlToSend, true);
    req.responseType = "blob";

    req.onload = function () {
        var blob = req.response;

        var link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.download = PDFName;
        link.click();
    };

    req.send();
}