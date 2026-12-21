/*
Language: FIX
Author: Brent Bradbury <brent@brentium.com>
*/

/** @type LanguageFn */
export default function(hljs) {
  // FIX fields are delimited by SOH (0x01); construct these patterns so the
  // control character is not embedded in a regex literal.
  const SOH = String.fromCharCode(1);
  const FIELD = new RegExp(`[^\\u2401${SOH}]+`);
  const FIELD_END = new RegExp(`[\\u2401${SOH}]`);
  const ATTRIBUTE = new RegExp(`([^\\u2401${SOH}=]+)`);
  const ATTRIBUTE_END = new RegExp(`=([^\\u2401${SOH}=]+)`);
  const VALUE_END = new RegExp(`([\\u2401${SOH}])`);

  return {
    name: 'FIX',
    contains: [
      {
        begin: FIELD,
        end: FIELD_END,
        excludeEnd: true,
        returnBegin: true,
        returnEnd: false,
        contains: [
          {
            begin: ATTRIBUTE,
            end: ATTRIBUTE_END,
            returnEnd: true,
            returnBegin: false,
            className: 'attr'
          },
          {
            begin: /=/,
            end: VALUE_END,
            excludeEnd: true,
            excludeBegin: true,
            className: 'string'
          }
        ]
      }
    ],
    case_insensitive: true
  };
}
