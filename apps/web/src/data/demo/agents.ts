export interface Agent {
    id: string;
    age: string;
    city: string;
    taste: string;
    income: string;
    score: number;
    avatarColor: string;
    pulsing?: boolean;
}

export const agents: Agent[] = [
    { id: '001', age: '24–30', city: 'Brooklyn', taste: 'A24 fan', income: '$60K+', score: 8.7, avatarColor: '#1a4a5a' },
    { id: '002', age: '28–34', city: 'Los Angeles', taste: 'Indie film', income: '$80K+', score: 7.2, avatarColor: '#2a2040' },
    { id: '003', age: '18–24', city: 'Atlanta', taste: 'Horror-curious', income: '$40K+', score: 6.5, avatarColor: '#3a1a1a' },
    { id: '004', age: '30–38', city: 'London', taste: 'Doc films', income: '$100K+', score: 9.1, avatarColor: '#0f2a42', pulsing: true },
    { id: '005', age: '22–28', city: 'Lagos', taste: 'African indie', income: '$50K+', score: 8.3, avatarColor: '#2e1a08' },
    { id: '006', age: '26–34', city: 'Tokyo', taste: 'K-drama', income: '$70K+', score: 7.8, avatarColor: '#1a1030' },
    { id: '007', age: '32–40', city: 'New York', taste: 'BookTok', income: '$120K+', score: 9.4, avatarColor: '#0f3a28', pulsing: true },
    { id: '008', age: '20–26', city: 'Mexico City', taste: 'Vertical drama', income: '$35K+', score: 6.9, avatarColor: '#2a1018' },
    { id: '009', age: '34–42', city: 'Berlin', taste: 'A24 fan', income: '$90K+', score: 8.1, avatarColor: '#1a2232' },
    { id: '010', age: '25–32', city: 'Toronto', taste: 'Indie film', income: '$75K+', score: 7.5, avatarColor: '#0f2828' },
    { id: '011', age: '19–25', city: 'Mumbai', taste: 'Horror-curious', income: '$30K+', score: 6.2, avatarColor: '#280a20' },
    { id: '012', age: '28–36', city: 'Chicago', taste: 'Doc films', income: '$85K+', score: 8.8, avatarColor: '#082838', pulsing: true },
    { id: '013', age: '22–30', city: 'Seoul', taste: 'K-drama', income: '$55K+', score: 7.6, avatarColor: '#180830' },
    { id: '014', age: '30–40', city: 'Paris', taste: 'BookTok', income: '$95K+', score: 9.0, avatarColor: '#083020' },
    { id: '015', age: '18–24', city: 'Houston', taste: 'Vertical drama', income: '$45K+', score: 6.7, avatarColor: '#300818' },
    { id: '016', age: '35–45', city: 'Sydney', taste: 'African indie', income: '$110K+', score: 8.4, avatarColor: '#082838' },
    { id: '017', age: '24–32', city: 'Nairobi', taste: 'Indie film', income: '$40K+', score: 7.0, avatarColor: '#201808' },
    { id: '018', age: '26–34', city: 'São Paulo', taste: 'Horror-curious', income: '$50K+', score: 6.8, avatarColor: '#300a18', pulsing: true },
    { id: '019', age: '29–37', city: 'Miami', taste: 'A24 fan', income: '$80K+', score: 8.6, avatarColor: '#0f3040' },
    { id: '020', age: '20–28', city: 'Amsterdam', taste: 'Doc films', income: '$65K+', score: 7.3, avatarColor: '#202232' },
];
