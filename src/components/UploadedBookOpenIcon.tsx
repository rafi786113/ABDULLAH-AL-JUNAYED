/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface UploadedBookOpenIconProps {
  className?: string;
}

export const UploadedBookOpenIcon: React.FC<UploadedBookOpenIconProps> = React.memo(({
  className = 'w-4 h-4',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center overflow-hidden rounded-md shrink-0 select-none ${className}`}
    >
      <img
        src="/assets/tiles/book-icon-sm.jpg"
        alt=""
        decoding="async"
        className="w-full h-full object-cover scale-[1.45] pointer-events-none"
      />
    </span>
  );
});
