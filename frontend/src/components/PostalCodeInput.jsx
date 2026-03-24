import React, { forwardRef } from 'react';
import { IMaskInput } from 'react-imask';

const PostalCodeMask = forwardRef(function PostalCodeMask(props, ref) {
  const { onChange, ...other } = props;
  return (
    <IMaskInput
      {...other}
      mask="000000"
      definitions={{ '0': /[0-9]/ }}
      onAccept={(value) => onChange({ target: { name: props.name, value } })}
      inputRef={ref}
    />
  );
});

const PostalCodeInput = ({ value, onChange, name, ...props }) => {
  return (
    <IMaskInput
      mask="000000"
      definitions={{ '0': /[0-9]/ }}
      value={value}
      onAccept={(value) => onChange({ target: { name, value } })}
      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
      {...props}
    />
  );
};

export default PostalCodeInput;