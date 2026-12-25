import styled from 'styled-components';
import { shade } from 'polished';

export const Container = styled.div``;

export const Header = styled.header`
  padding: 32px 0;
  background: #23262e;
`;

export const HeaderContent = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  align-items: center;

  > img {
    height: 80px;
  }

  button {
    margin-left: auto;
    background: transparent;
    border: 0;

    svg {
      color: #999591;
      width: 20px;
      height: 20px;
    }
  }
`;

export const Profile = styled.div`
  display: flex;
  align-items: center;
  margin-left: 80px;

  img {
    width: 56px;
    height: 56px;
    border-radius: 50px;
  }

  div {
    display: flex;
    flex-direction: column;
    margin-left: 16px;
    line-height: 24px;
  }

  span {
    color: #f4ede8;
  }

  a {
    text-decoration: none;
    color: #ff9000;

    &:hover {
      color: ${shade(0.2, '#ff9000')};
    }
  }
`;

export const Content = styled.main`
  max-width: 1120px;
  margin: 64px auto;
  display: flex;
`;

export const Schedule = styled.div`
  flex: 1;
  margin-right: 120px;

  h1 {
    font-size: 36px;
  }

  p {
    margin-top: 8px;
    color: #ff9000;
    display: flex;
    align-items: center;
    font-weight: 500;

    span {
      display: flex;
      align-items: center;
    }

    span + span::before {
      content: '';
      width: 1px;
      height: 12px;
      background: #ff9000;
      margin: 0 8px;
    }
  }
`;

export const NextAppointment = styled.div`
  margin-top: 64px;

  strong {
    color: #999591;
    font-size: 20px;
    font-weight: 400;
  }

  div {
    background: #3e3b47;
    display: flex;
    align-items: center;
    padding: 16px 24px;
    border-radius: 10px;
    margin-top: 24px;
    position: relative;

    &::before {
      position: absolute;
      height: 80%;
      width: 1px;
      left: 0;
      top: 10%;
      background: #ff9000;
      content: '';
    }

    img {
      width: 80px;
      height: 80px;
      border-radius: 50%;
    }

    strong {
      margin-left: 24px;
      color: #fff;
    }

    span {
      margin-left: auto;
      display: flex;
      align-items: center;
      color: #999591;

      svg {
        color: #ff9000;
        margin-right: 8px;
      }
    }
  }
`;

export const Section = styled.section`
  margin-top: 48px;

  > strong {
    color: #999591;
    font-size: 20px;
    line-height: 26px;
    border-bottom: 1px solid #3e3b47;
    display: block;
    padding-bottom: 16px;
    margin-bottom: 16px;
  }
`;

export const Appointment = styled.div`
  display: flex;
  align-items: center;

  & + div {
    margin-top: 16px;
  }

  span {
    margin-left: auto;
    display: flex;
    align-items: center;
    color: #f4ede8;
    width: 70px;

    svg {
      color: #ff9000;
      margin-right: 8px;
    }
  }

  div {
    flex: 1;
    background: #3e3b47;
    display: flex;
    align-items: center;
    padding: 16px 24px;
    border-radius: 10px;
    margin-left: 24px;

    img {
      width: 56px;
      height: 56px;
      border-radius: 50%;
    }

    strong {
      font-size: 20px;
      margin-left: 24px;
      color: #fff;
    }
  }
`;

export const Calendar = styled.aside`
  width: 380px;

  .rdp-root {
    position: relative;
    display: inline-block;
    font-size: 1rem;
    user-select: none;
    background: #28262e;
    border-radius: 10px;
  }

  .rdp-root,
  .rdp-month_grid {
    width: 100%;
  }

  .rdp-month {
    margin: 16px;
  }

  .rdp-month_caption {
    margin-bottom: 0.5em;
    padding: 0 0.5em;
    font-weight: 500;
    font-size: 1.15em;
  }

  .rdp-nav {
    position: absolute;
    top: 1em;
    right: 1.5em;
    display: flex;
    margin-top: 2px;
  }

  .rdp-button_previous,
  .rdp-button_next {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.25em;
    height: 1.25em;
    padding: 0;
    border: 0;
    background: transparent;

    &:hover {
      opacity: 0.8;
    }

    &[aria-disabled='true'] {
      display: none;
    }
  }

  .rdp-button_previous {
    margin-right: 0.25em;
  }

  .rdp-chevron {
    width: 1em;
    height: 1em;
    fill: #8b9898;
  }

  .rdp-month_grid {
    border-collapse: separate;
    border-spacing: 8px;
  }

  .rdp-weekday {
    padding: 0.5em;
    color: #8b9898;
    font-size: 0.875em;
    font-weight: normal;
    text-align: center;
  }

  .rdp-day {
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
    text-align: center;
    vertical-align: middle;
  }

  .rdp-day_button {
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;

    &:disabled {
      cursor: default;
    }
  }

  .rdp-available:not(.rdp-outside) {
    background: #3e3b47;
    border-radius: 10px;
    color: #fff;
  }

  .rdp-day:not(.rdp-disabled):not(.rdp-selected):not(.rdp-outside):hover {
    background: ${shade(0.2, '#3e3b47')};
  }

  .rdp-today {
    color: #d0021b;
    font-weight: normal;
  }

  .rdp-disabled {
    color: #666360 !important;
    background: transparent !important;
  }

  .rdp-selected {
    background: #ff9000 !important;
    border-radius: 10px;
    color: #232129 !important;
  }
`;
