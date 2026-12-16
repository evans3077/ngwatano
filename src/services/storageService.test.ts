import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInquiriesCsv,
  buildMembersCsv,
  escapeCsvCell,
  slugifyName,
} from './storageService';

test('escapeCsvCell neutralizes spreadsheet formula injection triggers cleanly', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell('+254712345678'), `"'+254712345678"`);
  assert.equal(escapeCsvCell('-1+1'), `"'-1+1"`);
  assert.equal(escapeCsvCell('@SUM(A1:A2)'), `"'@SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('\t=2+2'), `"'\t=2+2"`);
  assert.equal(escapeCsvCell('\r=2+2'), `"'\r=2+2"`);
  assert.equal(escapeCsvCell('  =HYPERLINK("https://evil.test")'), `"'  =HYPERLINK(""https://evil.test"")"`);

  // Safe values remain clean
  assert.equal(escapeCsvCell('Malindi Town'), 'Malindi Town');
  assert.equal(escapeCsvCell('Sokoni, Kilifi'), '"Sokoni, Kilifi"');
  assert.equal(escapeCsvCell(undefined), '');
});

test('buildMembersCsv and buildInquiriesCsv safely export Kenyan phones and formula-like notes', () => {
  const membersCsv = buildMembersCsv([
    {
      id: 'mem-1',
      fullName: 'Catherine Mutheu',
      phone: '+254 712 000 111',
      email: 'cat@example.com',
      constituency: 'Malindi',
      ward: 'Malindi Town',
      interest: 'Ward Volunteer',
      notes: '=SUM(1,2)',
      createdAt: '2026-12-16T00:00:00.000Z',
    },
  ]);

  assert.match(membersCsv, /"'\+254 712 000 111"/);
  assert.match(membersCsv, /"'=SUM\(1,2\)"/);

  const inquiriesCsv = buildInquiriesCsv([
    {
      id: 'inq-1',
      aspirantId: 'asp-sen-1',
      aspirantName: 'Hon. Joseph Munyoki Nzioka',
      inquiryType: 'Question',
      senderName: 'grace',
      senderPhone: '+254700111222',
      senderWard: 'Shela',
      question: '-What is the borehole plan?',
      status: 'New',
      createdAt: '2026-12-16T00:00:00.000Z',
    },
  ]);

  assert.match(inquiriesCsv, /"'\+254700111222"/);
  assert.match(inquiriesCsv, /"'-What is the borehole plan\?"/);
  assert.equal(slugifyName('Hon. Joseph Munyoki!'), 'hon-joseph-munyoki');
});
