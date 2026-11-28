const csvEscape = (value) => {
    if (value === null || value === undefined) {
        return '';
    }

    const text = String(value);

    if (/[",\n\r]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
};


const downloadCSV = (rows, filename) => {
    const csv =
        '\uFEFF' +
        rows
            .map((row) =>
                row
                    .map(csvEscape)
                    .join(',')
            )
            .join('\r\n');

    const blob = new Blob(
        [csv],
        {
            type: 'text/csv;charset=utf-8;'
        }
    );

    const url =
        URL.createObjectURL(blob);

    const link =
        document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
};


export const generateCorporateClientCSV = (client) => {

    // ============================================================
    // ONLY SOURCE FOR CORPORATE CSV
    // ============================================================

    const snapshot =
        client?.corporateFinancialData?.reportSnapshot;


    if (!snapshot?.steps?.length) {

        throw new Error(
            'Corporate report snapshot is missing. Ask the client to open the Corporate Profile and click Update Profile once.'
        );

    }


    const rows = [];


    // ============================================================
    // REPORT TITLE
    // ============================================================

    rows.push([
        'POSEIDON CORPORATE FINANCIAL REPORT'
    ]);

    rows.push([]);


    // ============================================================
    // STEP 1 → STEP 6
    // ============================================================

    snapshot.steps.forEach((step) => {

        // STEP TITLE

        rows.push([
            step.title
        ]);

        rows.push([]);


        // EVERY TABLE INSIDE THAT STEP

        (step.tables || []).forEach((table) => {

            // TABLE TITLE

            rows.push([
                table.title
            ]);


            // TABLE HEADER

            rows.push(
                table.columns || []
            );


            // TABLE ROWS

            (table.rows || []).forEach(
                (row) => {
                    rows.push(row);
                }
            );


            // Empty row between tables

            rows.push([]);

        });


        // Empty row between steps

        rows.push([]);

    });


    // ============================================================
    // DOWNLOAD
    // ============================================================

    // const filename =
    //     'corporate_client_financial_report.csv';

    const filename = `${client.name}.csv`;


    downloadCSV(
        rows,
        filename
    );
};