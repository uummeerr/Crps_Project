// The "Patent portfolio" panel on the Expertise page, copied from the doctor's
// own profile document.
//
// Each filing is [country, application no., publication no., status]. An empty
// string means it is missing. The page shows only the titles and countries; the
// numbers are kept here as the record.
//
// TO CONFIRM WITH THE DOCTOR. These were left out because the document's own
// figures are damaged or contradict each other:
//   - Application numbers turned into "E" notation by a spreadsheet:
//     spinal cord leads, India (201637E-11) and China (2014RE-12);
//     stenosis, China (2.0128E+11);
//     epidural access, China (2015RE-11) and India (2.01737E+11).
//   - Stenosis, United States: the first digit is unreadable, 13/351,166 or
//     13/551,166.
//   - Stenosis, Japan and Russia: both are given patent no. 2688087, so they
//     are marked "Granted" without a number.
//   - A US provisional application (62/369,952), marked "Not yet published".

// "Patent no. ..." and "Granted" are granted patents. "Notice of allowance
// received" is not one yet.
export const isGranted = (status) => Boolean(status) && /^(Patent no\.|Granted)/.test(status);

export const patents = [
  {
    title: "Secured and self-contained spinal cord stimulator leads and catheters",
    filings: [
      ["International", "PCT/US14/37217", "WO2015048133A2"],
      ["United States", "14/304,906", "US20150174366A1"],
      ["Canada", "2925288.06", "CA2925288A1"],
      ["Brazil", "BR112016016461-5", ""],
      ["Europe", "14849229.1", "EP3049010A2"],
      ["India", "", ""],
      ["South Korea", "10-2016-7010111", "KR20160062060A"],
      ["China", "", "CN105970994A"],
      ["Hong Kong", "17103154.7", ""],
    ],
  },
  {
    title: "Percutaneous methods for spinal stenosis and foraminal stenosis",
    filings: [
      ["International", "PCT/US12/47536", "WO2013012856A1"],
      ["United States", "", "US20130023880A1"],
      ["Australia", "2012334192", "AU2012284192B2", "Patent no. 2012284192"],
      ["Brazil", "BR112014031252-0", ""],
      ["Canada", "2842292", "CA2842292A1", "Notice of allowance received"],
      ["China", "", "CN104608011A", "Notice of allowance received"],
      ["Europe", "12814321.5", "EP2734131A1"],
      ["Hong Kong", "14109501.7", ""],
      ["India", "3318/KOLNP/2014", ""],
      ["Japan", "2014-521711", "JP2014527853A", "Granted"],
      ["South Korea", "10-2014-7003768", "KR20140068072A"],
      ["Mexico", "MX/a/2014/006734", "MX3014000734A"],
      ["Russia", "2014103183", "RU2616088C2", "Granted"],
    ],
  },
  {
    title: "Percutaneous system and methods for enhanced epidural access for spine surgery",
    filings: [
      ["United States", "14/791,264", "US20160060007A1"],
      ["International", "PCT/US16/67831", "WO2017007592A1"],
      ["United States", "15/432,609", "US20170150989A1", "Patent no. 9907568"],
      ["International", "PCT/US15/93044", "WO20160075327A1"],
      ["United States", "15/324,675", ""],
      ["Brazil", "BR112017006362-7", ""],
      ["China", "", ""],
      ["Europe", "15819652.7", "EP3166517A1"],
      ["India", "", ""],
      ["South Korea", "10-2017-7003850", ""],
    ],
  },
  {
    title: "Systems and methods for performing spinal surgery",
    filings: [
      ["International", "PCT/US15/54049", "WO2016054650A1"],
      ["United States", "14/874,965", "US20160106681A1"],
    ],
  },
];
