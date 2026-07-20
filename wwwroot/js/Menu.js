function attachCollapseEvents() {

    document.querySelectorAll('.collapse').forEach(function (el) {

        let arrow = document.querySelector(`[data-arrow="${el.id}"]`);

        if (!arrow) return;

        el.addEventListener('show.bs.collapse', function () {
            arrow.innerHTML = '▲';
        });

        el.addEventListener('hide.bs.collapse', function () {
            arrow.innerHTML = '▼';
        });
    });
}

$(document).ready(function () {

    $.ajax({
        url: '/Menu/GetMenu',
        type: 'GET',
        success: function (data) {

            let html = '';

            let groups = {};

            data.forEach(function (item) {

                let groupName = item.menU_GRPNAME || item.MENU_GRPNAME;

                if (!groups[groupName]) {
                    groups[groupName] = [];
                }

                groups[groupName].push(item);
            });

            let index = 0;

            for (let group in groups) {

                let collapseId = "menu_" + index;

                // MAIN MENU (your exact design kept)
                html += `
                            <a href="#${collapseId}"
                               data-bs-toggle="collapse"
                               class="d-flex justify-content-between align-items-center text-decoration-none">

                                <span>
                                    <i class="bi bi-circle-fill me-2"></i>
                                    <span class="fw-bold fs-6">${group}</span>
                                </span>

                                <span class="menu-arrow" data-arrow="${collapseId}">▼</span>
                            </a>

                            <div class="collapse ps-3" id="${collapseId}">
                        `;

                // SUB MENU
                groups[group].forEach(function (item) {


                    let url = item.menU_URL || item.MENU_URL;

                    url += url.includes("?")
                        ? "&t=" + Date.now()
                        : "?t=" + Date.now();

                    html += `<a href="${url}" class="d-block text-decoration-none text-light py-1"> <i class="bi bi-caret-right-fill me-2"></i> ${item.menU_NAME || item.MENU_NAME} </a>`;
                });

                html += `</div>`;

                index++;
            }

            $("#menuContainer").html(html);

            attachCollapseEvents();
        }
    });

    //For DataTables Or Tables
    $('.datatable').DataTable({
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
            $(this.api().table().container())
                .find('.dataTables_filter input')
                .attr('placeholder', 'Search...');
        }
    });
    //For DataTables Or Tables


});